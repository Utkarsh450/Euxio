import { execFile } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
export const root = fileURLToPath(new URL('../../../', import.meta.url));
export const log = (text: string) => process.stdout.write(`${text}\n`);

export async function run(cwd: string, command: string, ...args: string[]) {
  const child = execute(command, args, {
    cwd,
    env: { ...process.env, CI: '1', NG_CLI_ANALYTICS: 'false' },
    maxBuffer: 64_000_000,
  });
  child.child.stdin?.end();
  try {
    return (await child).stdout;
  } catch (error) {
    // Compilers write their findings here, and they are the only useful part.
    if (error instanceof Error && 'stdout' in error) log(String(error.stdout));
    throw error;
  }
}

/** Packs our package the way npm would, and returns the file. */
export async function packCli(folder: string): Promise<string> {
  await run(root, 'pnpm', 'build:cli');
  await run(path.join(root, 'packages/cli'), 'npm', 'pack', '--pack-destination', folder);
  const packed = (await readdir(folder)).find((name) => name.endsWith('.tgz'));
  if (!packed) throw new Error('npm pack made no file');
  return path.join(folder, packed);
}
