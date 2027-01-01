import path from 'node:path';
import { transformWithOxc } from 'vite';
import { toInstalled } from './registry-item.ts';

/** `dock.component.tsx` becomes `dock.component.js`. */
export const plainName = (target: string) => target.replace(/\.tsx?$/, '.js');
export const typesName = (target: string) => target.replace(/\.tsx?$/, '.d.ts');

/** Leaves out types and JSX, so every build tool reads the file without any setup. */
export async function toPlainScript(file: string, source: string): Promise<string> {
  const { code } = await transformWithOxc(toInstalled(file, source), path.basename(file), {
    jsx: { runtime: 'automatic', development: false },
    sourcemap: false,
    target: 'es2022',
  });
  // Only servers that render React read this line.
  return code.replace(/^['"]use client['"];\s*/, '');
}

/** The compiler wrote these types next to our own addresses, so they are rewritten the same way. */
export const toPlainTypes = (file: string, types: string) =>
  toInstalled(file, types.replaceAll(/import\("(@\/registry\/[^"]+)"\)/g, "import('$1')")).replace(
    /^'use client';\s*/,
    '',
  );
