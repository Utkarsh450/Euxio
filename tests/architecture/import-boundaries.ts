import path from 'node:path';

export type Layer = 'app' | 'modules' | 'shared' | 'registry';

const allowed: Record<Layer, readonly Layer[]> = {
  app: ['app', 'modules', 'shared', 'registry'],
  modules: ['modules', 'shared', 'registry'],
  shared: ['shared'],
  registry: ['registry'],
};

function isLayer(name: string | undefined): name is Layer {
  return name !== undefined && Object.hasOwn(allowed, name);
}

function layerOf(file: string): Layer | undefined {
  const name = file.split('/')[1];
  return isLayer(name) ? name : undefined;
}

export function importsIn(source: string): string[] {
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g;
  return Array.from(source.matchAll(pattern), (match) => match[1] ?? '');
}

/** `file` is relative to the project, for example `src/registry/core/utils/cn.ts`. */
export function findBoundaryErrors(file: string, source: string): string[] {
  const from = layerOf(file);
  if (!from) return [];
  return importsIn(source).filter((specifier) => {
    let target: string;
    if (specifier.startsWith('@/')) target = `src/${specifier.slice(2)}`;
    else if (specifier.startsWith('.'))
      target = path.posix.join(path.posix.dirname(file), specifier);
    else return false;
    const to = layerOf(target);
    return to !== undefined && !allowed[from].includes(to);
  });
}

const moduleAt = (target: string) => /^src\/modules\/([^/]+\/[^/]+)/.exec(target)?.[1];

/** Modules are used through their `index.ts`, so their inside can change without breaking others. */
export function findInsideErrors(file: string, source: string): string[] {
  const own = moduleAt(file);
  return importsIn(source).filter((specifier) => {
    if (!specifier.startsWith('@/') && !specifier.startsWith('.')) return false;
    const target = specifier.startsWith('@/')
      ? `src/${specifier.slice(2)}`
      : path.posix.join(path.posix.dirname(file), specifier);
    const other = moduleAt(target);
    return other !== undefined && other !== own && target !== `src/modules/${other}`;
  });
}
