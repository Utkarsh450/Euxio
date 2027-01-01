import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The components inside the package are generated, so a fresh checkout has none yet. Runs once before
 * all tests: two test files at once would build into the same folder.
 */
export function setup(): void {
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  if (existsSync(path.join(root, 'packages/cli/library/page/index.json'))) return;
  execFileSync('node', ['scripts/build/build-registry.ts'], { cwd: root });
  execFileSync('node', ['scripts/build/build-frameworks.ts'], { cwd: root });
}
