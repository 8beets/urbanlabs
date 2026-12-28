import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import { withDatabase } from '../../../src/commands/database';
import { WranglerIngestionDatabase } from '../../../src/lib/db/wrangler-ingestion';

vi.mock('wrangler', () => ({ getPlatformProxy: vi.fn() }));

const local = { prepare: vi.fn(), batch: vi.fn() };
const dispose = vi.fn();

describe('command database selection', () => {
  beforeEach(() => {
    dispose.mockReset();
    vi.mocked(getPlatformProxy)
      .mockReset()
      .mockResolvedValue({
        env: { DB: local },
        dispose,
      } as unknown as Awaited<ReturnType<typeof getPlatformProxy>>);
  });

  it('uses local D1 by default, never remote bindings', async () => {
    expect(await withDatabase({}, async (db) => db)).toBe(local);
    expect(getPlatformProxy).toHaveBeenCalledExactlyOnceWith({
      configPath: 'wrangler.jsonc',
      persist: { path: '.wrangler/state/v3' },
      remoteBindings: false,
    });
    expect(dispose).toHaveBeenCalledOnce();
  });

  it('uses production D1 only with remote', async () => {
    const db = await withDatabase({ remote: true }, async (db) => db);
    expect(db).toBeInstanceOf(WranglerIngestionDatabase);
    expect(getPlatformProxy).not.toHaveBeenCalled();
  });

  it('disposes the local proxy when the work fails', async () => {
    await expect(
      withDatabase({ persist: 'elsewhere' }, async () => {
        throw new Error('query failed');
      }),
    ).rejects.toThrow('query failed');
    expect(dispose).toHaveBeenCalledOnce();
  });
});
