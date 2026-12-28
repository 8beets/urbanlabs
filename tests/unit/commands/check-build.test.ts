import { randomBytes } from 'node:crypto';
import { mkdirSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { checkBuildCommand } from '../../../src/commands/check-build';
import { runCommand, useCommandSandbox } from '../../helpers/command';

const CLIENT = '.cloudflare/output/v1/workers/default/assets';
const write = (path: string, content: string | Buffer = '{}') => {
  const file = join(CLIENT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};
const remove = (path: string) =>
  rmSync(join(CLIENT, path), { recursive: true });
// Random bytes do not compress, so the gzipped size is just over the given size.
const incompressible = (kilobytes: number) => randomBytes(kilobytes * 1024);

describe('check-build command', () => {
  const output = useCommandSandbox();
  beforeEach(() => {
    write('index.html', '<!doctype html>');
    write('_astro/search.js', 'export {}');
    write('search/girona/live.json');
    write('search/girona/details/0.json');
    write('api/v1/cities.html');
    write('api/v1/cities/girona/courses.html');
    write('_headers', '/api/v1/*\n  Content-Type: application/vnd.api+json\n');
  });

  it('accepts a build within every budget and reports its sizes', async () => {
    await runCommand(checkBuildCommand);
    expect(output.stderr).toEqual([]);
    expect(process.exitCode).toBeUndefined();
    expect(JSON.parse(output.stdout[0]!)).toMatchObject({
      event: 'static_build_budget',
      files: 7,
      liveIndexes: 1,
      detailChunks: 1,
      apiDocuments: 2,
      largestLiveIndex: 'search/girona/live.json',
    });
  });

  it('accepts a city without editions, which has no detail files', async () => {
    write('search/priorat/live.json');
    await runCommand(checkBuildCommand);
    expect(process.exitCode).toBeUndefined();
  });

  it.each([
    ['search/reus/live.json', 150],
    ['search/girona/details/1.json', 20],
    ['_astro/map.js', 50],
    ['api/v1/cities/girona/courses.html', 1024],
  ])('rejects %s over its %i KB gzip budget', async (path, budget) => {
    write(path, incompressible(budget));
    await runCommand(checkBuildCommand);
    expect(output.stderr).toHaveLength(1);
    expect(output.stderr[0]).toContain(path);
    expect(output.stderr[0]).toContain(`(budget ${budget * 1024})`);
    expect(process.exitCode).toBe(1);
  });

  it('rejects a file over the Workers size limit', async () => {
    write('photo.bin');
    truncateSync(join(CLIENT, 'photo.bin'), 25 * 1024 * 1024 + 1);
    await runCommand(checkBuildCommand);
    expect(output.stderr).toEqual([
      expect.stringContaining('photo.bin is 26214401 bytes'),
    ]);
    expect(process.exitCode).toBe(1);
  });

  it('rejects API documents that would be served with the wrong type', async () => {
    write('_headers', '/*\n  X-Frame-Options: DENY\n');
    write('api/v1/cities/girona/extra.json');
    await runCommand(checkBuildCommand);
    expect(output.stderr).toEqual([
      expect.stringContaining('_headers has no "/api/v1/*'),
      expect.stringContaining('extra.json is not a .html file'),
    ]);
    expect(process.exitCode).toBe(1);
  });

  it.each([
    ['search/girona', 'No city search index was built'],
    ['api/v1/cities/girona', 'No city course document was built'],
  ])('fails when %s was not built', async (path, message) => {
    remove(path);
    await expect(runCommand(checkBuildCommand)).rejects.toThrow(message);
  });
});
