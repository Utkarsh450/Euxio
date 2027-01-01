import { posix as path } from 'node:path';
import { readProps, type PropInfo } from './read-props.ts';

/** Reads a source file, or returns null when it does not exist. Paths start at src/registry. */
export type ReadSource = (file: string) => string | null;

interface RegistryFile {
  target: string;
  content: string;
}

export interface RegistryItem {
  name: string;
  /** What can be shown on a page: exports that are components, not hooks or helpers. */
  components: string[];
  title: string;
  description: string;
  dependencies: string[];
  files: RegistryFile[];
  docs: string;
  meta: { version: string; props: PropInfo[] };
}

interface ItemOptions {
  meta: { slug: string; name: string; description: string; version: string };
  /** Where it is, from src/registry. */
  folder: string;
  read: ReadSource;
  /** Our own package.json dependencies, so people get versions we tested. */
  versions: Record<string, string>;
}

const ALIAS = '@/registry/';
const importPattern = /(from\s+)'([^']+)'/g;

/** Where a file lands in someone's project. */
export const targetFor = (file: string) =>
  file
    // Our categories are for us. People get one folder for each component.
    .replace(/^components\/[^/]+\//, 'components/')
    .replace(/^core\//, 'components/interaction-core/');

function resolveSource(file: string, read: ReadSource): string {
  const found = [`${file}.ts`, `${file}.tsx`, `${file}/index.ts`].find(
    (name) => read(name) !== null,
  );
  if (!found) throw new Error(`Cannot find ${file}`);
  return found;
}

/** Follows imports from the public entry, so tests, demos and unused files stay out. */
export function collectSources(entry: string, read: ReadSource) {
  const sources = new Map<string, string>();
  const packages = new Set<string>();

  function visit(file: string) {
    if (sources.has(file)) return;
    const source = read(file);
    if (source === null) throw new Error(`Cannot find ${file}`);
    sources.set(file, source);
    for (const [, , name = ''] of source.matchAll(importPattern)) {
      if (name.startsWith('.')) visit(resolveSource(path.join(path.dirname(file), name), read));
      else if (name.startsWith(ALIAS)) visit(resolveSource(name.slice(ALIAS.length), read));
      else if (name.startsWith('@/'))
        throw new Error(`${file} imports ${name}, which is not installed`);
      else
        packages.add(
          name
            .split('/')
            .slice(0, name.startsWith('@') ? 2 : 1)
            .join('/'),
        );
    }
  }

  visit(entry);
  return { sources, packages };
}

/** Rewrites our addresses so the file works in any project. */
export function toInstalled(file: string, source: string): string {
  const folder = path.dirname(targetFor(file));
  const content = source
    .replaceAll(importPattern, (whole, from: string, name: string) => {
      if (!name.startsWith(ALIAS)) return whole;
      return `${from}'${path.relative(folder, targetFor(name.slice(ALIAS.length)))}'`;
    })
    // These notes are for our own lint tool.
    .replaceAll(/^\s*(?:\/\/ oxlint-.*|\{\/\* oxlint-.*\*\/\})\n/gm, '');
  const needsBrowser = /import (?!type\b)[^;]*?from '(?:react|motion\/react)'/.test(source);
  return needsBrowser ? `'use client';\n\n${content}` : content;
}

/** The table of props on the site comes from the same files people install. */
function propsOf(types: string | undefined, sources: ReadonlyMap<string, string>): PropInfo[] {
  if (!types) return [];
  const markup = [...sources].filter(([file]) => file.endsWith('.component.tsx'));
  return readProps(types, markup.map(([, source]) => source).join('\n'));
}

export function createItem({ meta, folder, read, versions }: ItemOptions): RegistryItem {
  const entry = `${folder}/index.ts`;
  const { sources, packages } = collectSources(entry, read);
  // Every React app already has these.
  packages.delete('react');
  packages.delete('react-dom');
  const names = [...(sources.get(entry) ?? '').matchAll(/export \{([^}]+)\}/g)]
    .map(([, list = '']) => list.trim())
    .join(', ');

  return {
    name: meta.slug,
    components: names.split(', ').filter((name) => /^[A-Z]/.test(name)),
    title: meta.name,
    description: meta.description,
    dependencies: [...packages].toSorted().map((name) => {
      const version = versions[name];
      if (!version) throw new Error(`${meta.slug} uses ${name}, which is not in package.json`);
      return `${name}@${version}`;
    }),
    files: [...sources].map(([file, source]) => ({
      target: targetFor(file),
      content: toInstalled(file, source),
    })),
    docs: `import { ${names} } from '@/components/${meta.slug}'`,
    meta: {
      version: meta.version,
      props: propsOf(sources.get(`${folder}/${meta.slug}.types.ts`), sources),
    },
  };
}
