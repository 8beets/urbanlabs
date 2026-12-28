import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ingestPlanCommand } from '../../../src/commands/ingest-plan';
import { loadSourceStatuses } from '../../../src/lib/db/ingestion-status';
import { sources } from '../../../src/lib/sources';
import { runCommand, useCommandSandbox } from '../../helpers/command';

vi.mock('../../../src/lib/db/ingestion-status', () => ({
  loadSourceStatuses: vi.fn(),
}));

const now = new Date('2026-12-01T04:17:00Z');
const hoursAgo = (hours: number) =>
  new Date(now.getTime() - hours * 3_600_000).toISOString();

describe('ingest-plan command', () => {
  const output = useCommandSandbox();
  const batches = () => JSON.parse(output.stdout.join('\n')) as string[];
  const [first, second, third] = sources.map((source) => source.id);

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now });
    // Three sources are due (the third is the stalest); all others are recent.
    const ages = new Map([
      [first, 21],
      [second, 30],
      [third, 90],
    ]);
    vi.mocked(loadSourceStatuses)
      .mockReset()
      .mockImplementation(async (_db, ids) =>
        ids.map((id) => ({ id, lastSuccessAt: hoursAgo(ages.get(id) ?? 1) })),
      );
  });

  it('prints only the due sources, stalest first', async () => {
    await runCommand(ingestPlanCommand);
    expect(batches()).toEqual([[third, second, first].join(',')]);
    expect(output.stderr.join()).toContain(`Planned 3 of ${sources.length}`);
  });

  it('applies the age, batch size and per-run limits', async () => {
    await runCommand(ingestPlanCommand, '--batch-size', '1');
    expect(batches()).toEqual([third, second, first]);
    output.stdout.length = 0;
    await runCommand(ingestPlanCommand, '--min-age-hours', '25');
    expect(batches()).toEqual([[third, second].join(',')]);
    output.stdout.length = 0;
    await runCommand(ingestPlanCommand, '--max-sources', '1');
    expect(batches()).toEqual([third]);
  });

  it('plans explicit sources without reading the run history', async () => {
    const recent = sources.at(-1)!.id;
    await runCommand(ingestPlanCommand, '--sources', `${recent},${first}`);
    expect(batches()).toEqual([`${recent},${first}`]);
    expect(loadSourceStatuses).not.toHaveBeenCalled();
  });

  it('plans every source with --force, ignoring the per-run limit', async () => {
    await runCommand(ingestPlanCommand, '--force', '--max-sources', '1');
    expect(batches().flatMap((batch) => batch.split(','))).toEqual(
      sources.map((source) => source.id),
    );
  });

  it('hands the batches to the workflow', async () => {
    vi.stubEnv('GITHUB_OUTPUT', 'output.txt');
    vi.stubEnv('GITHUB_STEP_SUMMARY', 'summary.md');
    await runCommand(ingestPlanCommand);
    expect(readFileSync('output.txt', 'utf8')).toBe(
      `batches=${JSON.stringify([[third, second, first].join(',')])}\n`,
    );
    expect(readFileSync('summary.md', 'utf8')).toContain(
      '3 source(s) in 1 batch(es)',
    );
  });

  it('outputs [] when nothing is due, which skips the ingest job', async () => {
    vi.stubEnv('GITHUB_OUTPUT', 'output.txt');
    await runCommand(ingestPlanCommand, '--min-age-hours', '1000');
    expect(readFileSync('output.txt', 'utf8')).toBe('batches=[]\n');
  });

  it.each(['-1', '1.5', 'many', ''])(
    'rejects a batch size of "%s"',
    async (value) => {
      await expect(
        runCommand(ingestPlanCommand, `--batch-size=${value}`),
      ).rejects.toThrow('non-negative integer');
      expect(output.stdout).toEqual([]);
    },
  );
});
