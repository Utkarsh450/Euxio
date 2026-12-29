import { spawn } from 'node:child_process';
import { Problem } from './problem.ts';
import type { Manager } from './project.ts';

export const installArguments = (manager: Manager, packages: readonly string[]) => [
  manager === 'npm' ? 'install' : 'add',
  ...packages,
];

/** Runs the package manager of the project, and shows what it says. */
export async function addPackages(
  root: string,
  manager: Manager,
  packages: readonly string[],
  quiet = false,
) {
  const windows = process.platform === 'win32';
  const words = installArguments(manager, packages);
  const code = await new Promise<number | null>((resolve) => {
    // On Windows these commands are scripts, which only a shell can start. There ^ needs quotes.
    const child = spawn(manager, windows ? words.map((word) => `"${word}"`) : words, {
      cwd: root,
      // Quiet leaves the normal output alone, which may belong to somebody else.
      stdio: quiet ? ['ignore', process.stderr, process.stderr] : 'inherit',
      shell: windows,
    });
    child.on('error', () => resolve(null));
    child.on('close', resolve);
  });
  if (code === 0) return;
  throw new Problem(
    'The packages could not be added, so no component was added either.',
    `Try it yourself: ${manager} ${words.join(' ')}`,
  );
}
