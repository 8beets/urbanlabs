import { existsSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { freshnessCommand } from '../../../src/commands/freshness';
import { centres } from '../../../src/lib/centres/registry';
import {
  loadSourceCategories,
  loadSourceStatuses,
} from '../../../src/lib/db/ingestion-status';
import { sources } from '../../../src/lib/sources';
import { runCommand, useCommandSandbox } from '../../helpers/command';

vi.mock('../../../src/lib/db/ingestion-status', () => ({
  loadSourceCategories: vi.fn(),
  loadSourceStatuses: vi.fn(),
}));
// One centre with fixed dates keeps the test independent of registry re-verifications.
vi.mock('../../../src/lib/centres/registry', async (importOriginal) => {
  const { centres } =
    await importOriginal<typeof import('../../../src/lib/centres/registry')>();
  const centre = centres.find((candidate) => candidate.profile.location)!;
  const verifiedAt = '2026-11-06';
  return {
    centres: [
      {
        ...centre,
        profile: {
          ...centre.profile,
          detailsVerifiedAt: verifiedAt,
          location: { ...centre.profile.location!, verifiedAt },
        },
        registration: { ...centre.registration, verifiedAt },
      },
    ],
  };
});

const REPORT = 'freshness-report.md';

describe('freshness command', () => {
  const output = useCommandSandbox();
  const at = (now: string) =>
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) });
  beforeEach(() => {
    vi.stubEnv('GITHUB_OUTPUT', 'output.txt');
    vi.mocked(loadSourceCategories).mockReset().mockResolvedValue([]);
    vi.mocked(loadSourceStatuses)
      .mockReset()
      .mockImplementation(async (_db, ids) =>
        ids.map((id) => ({ id, lastSuccessAt: '2026-12-01T04:00:00Z' })),
      );
  });

  it('reports fresh data without writing a report file', async () => {
    at('2026-12-02T12:00:00Z');
    await runCommand(freshnessCommand);
    expect(output.stdout).toEqual(['Everything is fresh.']);
    expect(existsSync(REPORT)).toBe(false);
    expect(readFileSync('output.txt', 'utf8')).toBe('stale=false\n');
  });

  it('writes the report the workflow publishes when a source is stale', async () => {
    at('2026-12-02T12:00:00Z');
    const stale = sources[0]!.id;
    vi.mocked(loadSourceStatuses).mockResolvedValue([
      { id: stale, lastSuccessAt: '2026-11-20T04:00:00Z' },
    ]);
    vi.mocked(loadSourceCategories).mockResolvedValue(['NOVA CATEGORIA']);
    await runCommand(freshnessCommand);
    const report = readFileSync(REPORT, 'utf8');
    expect(report).toContain(`\`${stale}\`: last success 2026-11-20`);
    expect(report).toContain('NOVA CATEGORIA');
    expect(output.stdout).toEqual([report]);
    expect(readFileSync('output.txt', 'utf8')).toBe('stale=true\n');
  });

  it('checks only the reviewed registry dates with --offline', async () => {
    at('2027-06-01T12:00:00Z');
    await runCommand(freshnessCommand, '--offline');
    expect(loadSourceStatuses).not.toHaveBeenCalled();
    expect(loadSourceCategories).not.toHaveBeenCalled();
    const report = readFileSync(REPORT, 'utf8');
    expect(report).toContain(centres[0]!.id);
    expect(report).not.toContain('without a successful import');
  });
});
