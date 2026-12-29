import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { CORE } from './files.ts';
import { frameworkOf, type Framework } from './framework.ts';
import { Problem } from './problem.ts';

export type Manager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export interface Project {
  root: string;
  framework: Framework;
  manager: Manager;
  /** Names of the packages it already has. */
  packages: ReadonlySet<string>;
  /** The style sheet that loads Tailwind CSS. A page without a build tool has none. */
  styles: string | null;
  /** Where components go. */
  components: string;
}

const lockfiles: readonly (readonly [file: string, manager: Manager])[] = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
];
const managers: readonly string[] = ['npm', 'pnpm', 'yarn', 'bun'];
const isManager = (name: string): name is Manager => managers.includes(name);

/** This folder and every folder around it, the nearest first. */
function* around(folder: string) {
  let at = path.resolve(folder);
  for (;;) {
    yield at;
    const parent = path.dirname(at);
    if (parent === at) return;
    at = parent;
  }
}

/** The lock file decides, also when it lies at the top of a monorepo. */
export function findManager(root: string, agent = process.env['npm_config_user_agent'] ?? '') {
  for (const folder of around(root)) {
    const found = lockfiles.find(([file]) => existsSync(path.join(folder, file)));
    if (found) return found[1];
  }
  const name = agent.split('/')[0] ?? '';
  return isManager(name) ? name : 'npm';
}

export const loadsTailwind = (css: string) =>
  /@import\s+(?:url\(\s*)?['"]tailwindcss['"]/.test(css);

const SKIPPED = new Set([
  'node_modules',
  'dist',
  'build',
  'out',
  'coverage',
  'public',
  'vendor',
  'storage',
]);

/** Looks close to the top first, because that is where the main style sheet is. */
async function findStyles(root: string): Promise<string | null> {
  let folders = [root];
  for (let depth = 0; depth < 5 && folders.length > 0; depth += 1) {
    const deeper: string[] = [];
    for (const folder of folders) {
      const entries = await readdir(folder, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(folder, entry.name);
        if (entry.isDirectory()) {
          if (!SKIPPED.has(entry.name) && !entry.name.startsWith('.')) deeper.push(full);
        } else if (entry.name.endsWith('.css') && loadsTailwind(await readFile(full, 'utf8'))) {
          return full;
        }
      }
    }
    folders = deeper;
  }
  return null;
}

/** Where a project of this kind keeps its components. */
function usualFolder(root: string) {
  if (existsSync(path.join(root, 'artisan'))) return 'resources/js/components';
  return existsSync(path.join(root, 'src')) ? 'src/components' : 'components';
}

function inside(root: string, folder: string) {
  const components = path.resolve(root, folder);
  if (!path.relative(root, components).startsWith('..')) return components;
  throw new Problem('The components folder must be inside your project.', 'Choose another --path.');
}

/** Reads everything first, so a project that is not ready stays untouched. */
export async function readProject(
  folder: string,
  { componentsPath, framework: wanted }: { componentsPath?: string; framework?: Framework } = {},
): Promise<Project> {
  const root = [...around(folder)].find((at) => existsSync(path.join(at, 'package.json')));
  if (!root || wanted === 'page') {
    if (wanted !== undefined && wanted !== 'page') {
      throw new Problem('There is no package.json here.', 'Run this inside your project.');
    }
    const base = path.resolve(folder);
    return {
      root: base,
      framework: 'page',
      manager: findManager(base),
      packages: new Set(),
      styles: null,
      components: inside(base, componentsPath ?? 'components'),
    };
  }
  const manifest: Partial<Record<string, Record<string, string>>> = JSON.parse(
    await readFile(path.join(root, 'package.json'), 'utf8'),
  );
  const packages = new Set(
    ['dependencies', 'devDependencies', 'peerDependencies'].flatMap((kind) =>
      Object.keys(manifest[kind] ?? {}),
    ),
  );
  const styles = await findStyles(root);
  if (!styles) {
    throw new Problem(
      'No style sheet here loads Tailwind CSS 4.',
      'Set it up first: https://tailwindcss.com/docs/installation. For ready files without it, use --framework page.',
    );
  }
  const components = inside(root, componentsPath ?? usualFolder(root));
  // We bring React along ourselves, so it says nothing about a project that already has our code.
  const isPlain = existsSync(path.join(components, CORE, 'mount/index.js'));
  const found = frameworkOf(packages);
  const framework = wanted ?? (found === 'react' && isPlain ? 'vanilla' : found);
  return { root, framework, manager: findManager(root), packages, styles, components };
}
