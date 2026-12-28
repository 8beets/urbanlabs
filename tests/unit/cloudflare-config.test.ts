import { afterEach, describe, expect, it, vi } from 'vitest';
import { unstable_readConfig } from 'wrangler';

const workerD1 = async (env: string) => {
  vi.resetModules();
  vi.stubEnv('CLOUDFLARE_ENV', env);
  const { default: config } = await import('../../cloudflare.config');
  const { name, id } = (await config).worker.env.DB;
  return { name, id };
};
const wranglerD1 = (env?: string) => {
  const [db] = unstable_readConfig(
    { config: 'wrangler.jsonc', env },
    { hideWarnings: true },
  ).d1_databases;
  return { name: db?.database_name, id: db?.database_id };
};

// The Worker reads cloudflare.config.ts and the D1 commands read wrangler.jsonc.
describe('Cloudflare configuration', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('gives the Worker and the D1 commands the same production database', async () => {
    expect(await workerD1('production')).toEqual(wranglerD1('production'));
  });

  it('keeps every other build on the local database', async () => {
    expect(await workerD1('')).toEqual(wranglerD1());
    expect(await workerD1('')).not.toEqual(await workerD1('production'));
  });
});
