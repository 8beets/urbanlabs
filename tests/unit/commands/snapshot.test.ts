import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { withDatabase } from '../../../src/commands/database';
import { snapshotCommand } from '../../../src/commands/snapshot';
import { exportSnapshot } from '../../../src/lib/catalog/export';
import type { Snapshot } from '../../../src/lib/catalog/types';
import { runCommand, useCommandSandbox } from '../../helpers/command';

vi.mock('../../../src/commands/database', () => ({ withDatabase: vi.fn() }));
vi.mock('../../../src/lib/catalog/export', () => ({ exportSnapshot: vi.fn() }));

// The command only counts and serializes these; the export has its own tests.
const snapshot = {
  generatedAt: '2026-12-01T00:00:00.000Z',
  editions: [{}, {}],
  centres: [{}],
} as unknown as Snapshot;

describe('snapshot command', () => {
  const output = useCommandSandbox();
  beforeEach(() => {
    vi.mocked(withDatabase)
      .mockReset()
      .mockImplementation((_options, use) =>
        use({ prepare: vi.fn(), batch: vi.fn() }),
      );
    vi.mocked(exportSnapshot).mockReset().mockResolvedValue(snapshot);
    vi.stubEnv('URBANLABS_SNAPSHOT', undefined);
  });

  it('writes the local catalogue to the default path', async () => {
    await runCommand(snapshotCommand, '--persist', 'state');
    expect(vi.mocked(withDatabase).mock.lastCall![0]).toEqual({
      persist: 'state',
    });
    expect(JSON.parse(readFileSync('.cache/snapshot.json', 'utf8'))).toEqual(
      snapshot,
    );
    expect(JSON.parse(output.stdout[0]!)).toMatchObject({
      event: 'snapshot_exported',
      target: 'local',
      editions: 2,
      centres: 1,
    });
  });

  it('reads production with --remote and creates the configured directory', async () => {
    vi.stubEnv('URBANLABS_SNAPSHOT', 'nested/directory/catalogue.json');
    await runCommand(snapshotCommand, '--remote');
    expect(vi.mocked(withDatabase).mock.lastCall![0].remote).toBe(true);
    expect(existsSync('nested/directory/catalogue.json')).toBe(true);
    expect(output.stdout[0]).toContain('"target":"remote"');
  });

  it('keeps the previous snapshot when the export fails', async () => {
    vi.stubEnv('URBANLABS_SNAPSHOT', 'catalogue.json');
    writeFileSync('catalogue.json', 'previous');
    vi.mocked(exportSnapshot).mockRejectedValue(new Error('D1 is down'));
    await expect(runCommand(snapshotCommand)).rejects.toThrow('D1 is down');
    expect(readFileSync('catalogue.json', 'utf8')).toBe('previous');
  });
});
