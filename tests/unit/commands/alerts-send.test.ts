import { beforeEach, describe, expect, it, vi } from 'vitest';
import { alertsSendCommand } from '../../../src/commands/alerts-send';
import { createEmailSender } from '../../../src/lib/alerts/sender';
import {
  purgeUnconfirmed,
  sendDueDigests,
} from '../../../src/lib/alerts/service';
import { runCommand, useCommandSandbox } from '../../helpers/command';

const cities = [{ id: 'girona', name: 'Girona' }];
vi.mock('../../../src/lib/db/wrangler-ingestion', () => ({
  WranglerIngestionDatabase: class {
    prepare = () => ({ all: async () => ({ results: cities }) });
  },
}));
vi.mock('../../../src/lib/db/clock', () => ({
  liveCutoffDate: async () => '2026-12-01',
}));
vi.mock('../../../src/lib/alerts/sender', () => ({
  createEmailSender: vi.fn(),
}));
vi.mock('../../../src/lib/alerts/service', () => ({
  purgeUnconfirmed: vi.fn(),
  sendDueDigests: vi.fn(),
}));

const provider = { send: vi.fn() };
const result = { due: 2, sent: 2, empty: 0, failed: 0, truncated: false };

describe('alerts-send command', () => {
  const output = useCommandSandbox();
  beforeEach(() => {
    vi.mocked(createEmailSender).mockReset().mockReturnValue(provider);
    vi.mocked(purgeUnconfirmed).mockReset().mockResolvedValue();
    vi.mocked(sendDueDigests).mockReset().mockResolvedValue(result);
    vi.stubEnv('SITE_URL', 'https://urbanlabs.example/');
    vi.stubEnv('ALERT_TOKEN_SECRET', 'test-secret');
    vi.stubEnv('ALERT_DAILY_LIMIT', undefined);
  });

  it('purges unconfirmed sign-ups, then sends with the email provider', async () => {
    await runCommand(alertsSendCommand);
    expect(purgeUnconfirmed).toHaveBeenCalledBefore(vi.mocked(sendDueDigests));
    expect(sendDueDigests).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        sender: provider,
        secret: 'test-secret',
        siteUrl: 'https://urbanlabs.example',
        cities,
      }),
      { today: '2026-12-01', emailLimit: 250, dryRun: false },
    );
    expect(JSON.parse(output.stdout[0]!)).toEqual({
      event: 'alert_digests',
      dryRun: false,
      ...result,
    });
    expect(process.exitCode).toBeUndefined();
  });

  it('neither purges nor creates the email provider in a dry run', async () => {
    await runCommand(alertsSendCommand, '--dry-run');
    expect(purgeUnconfirmed).not.toHaveBeenCalled();
    expect(createEmailSender).not.toHaveBeenCalled();
    expect(vi.mocked(sendDueDigests).mock.lastCall![1].dryRun).toBe(true);
  });

  it.each([['--dryrun'], ['--dry-run-please'], ['--limit=many']])(
    'rejects %s instead of sending real emails',
    async (option) => {
      await expect(runCommand(alertsSendCommand, option)).rejects.toThrow();
      expect(sendDueDigests).not.toHaveBeenCalled();
    },
  );

  it('takes the email limit from --limit, then ALERT_DAILY_LIMIT', async () => {
    const limit = () => vi.mocked(sendDueDigests).mock.lastCall![1].emailLimit;
    vi.stubEnv('ALERT_DAILY_LIMIT', '40');
    await runCommand(alertsSendCommand);
    expect(limit()).toBe(40);
    await runCommand(alertsSendCommand, '--limit', '0');
    expect(limit()).toBe(0);
  });

  it.each([
    ['SITE_URL', undefined, 'https origin'],
    ['SITE_URL', 'http://urbanlabs.example', 'https origin'],
    ['SITE_URL', 'https://urbanlabs.example/es', 'https origin'],
    ['ALERT_DAILY_LIMIT', 'lots', 'non-negative integer'],
  ])('refuses to run with %s=%s', async (name, value, message) => {
    vi.stubEnv(name, value);
    await expect(runCommand(alertsSendCommand)).rejects.toThrow(message);
    expect(purgeUnconfirmed).not.toHaveBeenCalled();
    expect(sendDueDigests).not.toHaveBeenCalled();
  });

  it('exits with an error when an email failed', async () => {
    vi.mocked(sendDueDigests).mockResolvedValue({ ...result, failed: 1 });
    await runCommand(alertsSendCommand);
    expect(process.exitCode).toBe(1);
  });

  it('warns when the course scan was truncated', async () => {
    vi.mocked(sendDueDigests).mockResolvedValue({ ...result, truncated: true });
    await runCommand(alertsSendCommand);
    expect(output.stderr.join()).toContain('alert_new_courses_truncated');
    expect(process.exitCode).toBeUndefined();
  });
});
