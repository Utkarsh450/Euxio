import { readFile } from 'node:fs/promises';
import { entryFiles, usageFor } from './entries.ts';
import { CORE } from './files.ts';
import type { Framework } from './framework.ts';
import type { LibraryEntry, LibraryFile, LibraryItem } from './library.types.ts';
import { Problem } from './problem.ts';

/** The components travel inside this package, so adding one needs no website. */
const library = new URL('../library/', import.meta.url);

async function readJson<Value>(file: string): Promise<Value> {
  return JSON.parse(await readFile(new URL(file, library), 'utf8'));
}

export const readIndex = () => readJson<readonly LibraryEntry[]>('index.json');
export const readGuide = (name: string) => readFile(new URL(`guides/${name}.md`, library), 'utf8');
export const readTheme = () => readFile(new URL('theme.css', library), 'utf8');

/** How many letters to change, add or remove to get from one word to the other. */
function difference(one: string, other: string): number {
  let row = Array.from({ length: other.length + 1 }, (_, at) => at);
  for (const [at, letter] of Array.from(one).entries()) {
    const next = [at + 1];
    for (const [place, wanted] of Array.from(other).entries()) {
      next.push(
        Math.min(
          (next[place] ?? 0) + 1,
          (row[place + 1] ?? 0) + 1,
          (row[place] ?? 0) + Number(letter !== wanted),
        ),
      );
    }
    row = next;
  }
  return row.at(-1) ?? 0;
}

/** The name somebody probably meant, or null when nothing comes close. */
export function closest(name: string, names: readonly string[]): string | null {
  const [best] = names
    .map((known) => ({
      known,
      away: known.split('-').includes(name) ? 1 : difference(name, known),
    }))
    .toSorted((a, b) => a.away - b.away);
  return best && best.away <= Math.max(2, name.length / 3) ? best.known : null;
}

interface MountPart {
  files: readonly LibraryFile[];
  dependencies: readonly string[];
  /** For projects with TypeScript. */
  types: readonly string[];
}

const adapters: Partial<Record<Framework, readonly (readonly [from: string, to: string])[]>> = {
  vue: [
    ['vue.js', 'vue.js'],
    ['vue.d.ts', 'vue.d.ts'],
  ],
  svelte: [
    ['svelte.js', 'svelte.js'],
    ['svelte.d.ts', 'svelte.d.ts'],
  ],
  angular: [['angular.ts.txt', 'angular.ts']],
};

/** What runs a component where React does not run the page. */
export async function readShared(framework: Framework, hasTypes: boolean): Promise<LibraryItem[]> {
  if (framework === 'react' || framework === 'page') return [];
  const part = await readJson<MountPart>('mount.json');
  const own = await Promise.all(
    (adapters[framework] ?? []).map(async ([from, to]) => ({
      target: `${CORE}/${to}`,
      content: await readFile(new URL(`adapters/${from}`, library), 'utf8'),
    })),
  );
  return [
    {
      name: CORE,
      components: [],
      dependencies: [...part.dependencies, ...(hasTypes ? part.types : [])],
      files: [...part.files, ...own],
      usage: '',
    },
  ];
}

async function readItem(name: string, framework: Framework): Promise<LibraryItem> {
  const item = await readJson<LibraryItem>(
    `${framework === 'react' || framework === 'page' ? 'items' : 'plain'}/${name}.json`,
  );
  const usage = usageFor(item, framework);
  if (framework !== 'page') {
    return { ...item, usage, files: [...item.files, ...entryFiles(item, framework)] };
  }
  const targets =
    (await readJson<Record<string, readonly string[]>>('page/index.json'))[name] ?? [];
  const files = targets.map(async (target) => ({
    target,
    content: await readFile(new URL(`page/${target}`, library), 'utf8'),
  }));
  return { ...item, usage, dependencies: [], files: await Promise.all(files) };
}

/** Stops with a hint when a name is not one of ours. */
export async function checkNames(names: readonly string[]) {
  const known = (await readIndex()).map(({ name }) => name);
  for (const name of names) {
    if (known.includes(name)) continue;
    const hint = closest(name, known);
    throw new Problem(
      `There is no component called "${name}".`,
      hint ? `Did you mean "${hint}"?` : 'Run "list" to see all of them.',
    );
  }
}

export const readItems = (names: readonly string[], framework: Framework) =>
  Promise.all([...new Set(names)].map((name) => readItem(name, framework)));
