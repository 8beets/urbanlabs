import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ingestCommand } from '../../../src/commands/ingest';
import { withDatabase } from '../../../src/commands/database';
import { runIngestion } from '../../../src/lib/ingestion/run';
import { runCommand, useCommandSandbox } from '../../helpers/command';

vi.mock('../../../src/commands/database', () => ({ withDatabase: vi.fn() }));
vi.mock('../../../src/lib/ingestion/run', () => ({ runIngestion: vi.fn() }));

const batch = ['--sources', 'miram-urgell,miram-can-baste'];
const ingested = () =>
  vi.mocked(runIngestion).mock.calls.map(([, , source]) => source.id);

describe('ingest command', () => {
  const output = useCommandSandbox();
  beforeEach(() => {
    vi.mocked(withDatabase)
      .mockReset()
      .mockImplementation((_options, use) =>
        use({ prepare: vi.fn(), batch: vi.fn() }),
      );
    vi.mocked(runIngestion)
      .mockReset()
      .mockResolvedValue({ count: 1, runId: 'run' });
  });

  it.each([
    [[], 'LOCAL D1'],
    [['--remote'], 'REMOTE D1'],
  ])('does nothing without --live %j', async (args, target) => {
    await runCommand(ingestCommand, ...args);
    expect(withDatabase).not.toHaveBeenCalled();
    expect(runIngestion).not.toHaveBeenCalled();
    expect(output.stdout.join()).toContain(target);
  });

  it('writes to local D1 unless --remote is given', async () => {
    await runCommand(ingestCommand, '--live', ...batch);
    expect(vi.mocked(withDatabase).mock.lastCall![0].remote).toBeFalsy();
    await runCommand(ingestCommand, '--live', '--remote', ...batch);
    expect(vi.mocked(withDatabase).mock.lastCall![0].remote).toBe(true);
  });

  it('ingests only the selected sources', async () => {
    await runCommand(ingestCommand, '--live', ...batch);
    expect(ingested()).toEqual(['miram-urgell', 'miram-can-baste']);
    expect(process.exitCode).toBeUndefined();
  });

  it('continues after a failing source and exits with an error', async () => {
    vi.mocked(runIngestion).mockRejectedValueOnce(new Error('source is down'));
    await runCommand(ingestCommand, '--live', ...batch);
    expect(ingested()).toEqual(['miram-urgell', 'miram-can-baste']);
    expect(output.stderr).toEqual(['source is down']);
    expect(process.exitCode).toBe(1);
  });

  it('rejects an unapproved source before opening a database', async () => {
    await expect(
      runCommand(ingestCommand, '--live', '--source', 'not-approved'),
    ).rejects.toThrow();
    expect(withDatabase).not.toHaveBeenCalled();
  });
});
