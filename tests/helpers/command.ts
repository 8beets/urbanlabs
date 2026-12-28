import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Command } from 'commander';
import { afterEach, beforeEach, vi } from 'vitest';

/** Parses like the CLI does, but throws on invalid options instead of exiting. */
export async function runCommand(command: Command, ...args: string[]) {
  await command
    .exitOverride()
    .configureOutput({ writeErr: () => {} })
    .parseAsync(args, { from: 'user' });
}

/**
 * Runs each test in an empty working directory with captured output, no CI variables
 * and a clean exit code, so a command cannot touch the repository or fail the test run.
 */
export function useCommandSandbox() {
  const original = process.cwd();
  const sandbox = { directory: '', stdout: [''], stderr: [''] };
  beforeEach(() => {
    sandbox.directory = mkdtempSync(join(tmpdir(), 'urbanlabs-command-'));
    process.chdir(sandbox.directory);
    sandbox.stdout = [];
    sandbox.stderr = [];
    const capture = (lines: string[]) => (line: unknown) => {
      lines.push(String(line));
    };
    vi.spyOn(console, 'log').mockImplementation(capture(sandbox.stdout));
    vi.spyOn(console, 'info').mockImplementation(capture(sandbox.stdout));
    vi.spyOn(console, 'warn').mockImplementation(capture(sandbox.stderr));
    vi.spyOn(console, 'error').mockImplementation(capture(sandbox.stderr));
    vi.stubEnv('GITHUB_OUTPUT', undefined);
    vi.stubEnv('GITHUB_STEP_SUMMARY', undefined);
    process.exitCode = undefined;
  });
  afterEach(() => {
    process.chdir(original);
    rmSync(sandbox.directory, { recursive: true, force: true });
    process.exitCode = undefined;
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  return sandbox;
}
