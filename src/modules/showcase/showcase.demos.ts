import { lazy, type ComponentType } from 'react';
import type { DemoLoaders } from './showcase.demos.types';

const files = import.meta.glob<Record<string, ComponentType>>(
  '/src/registry/components/*/*/*.demo.tsx',
);

/** Every folder has one demo, and the demo file exports nothing else. */
const loaders: DemoLoaders = Object.fromEntries(
  Object.entries(files).map(([path, load]) => [
    path.split('/').at(-2) ?? path,
    async () => {
      const Demo = Object.values(await load())[0];
      if (!Demo) throw new Error(`${path} exports nothing`);
      return { default: Demo };
    },
  ]),
);

/** Downloaded when a card is shown. */
export const demos: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(loaders).map(([slug, load]) => [slug, lazy(load)]),
);

/** Fetches a demo early, for example while the pointer is on its picture. */
export function preloadDemo(slug: string): void {
  // When this fails, opening the demo tries again and shows the problem.
  loaders[slug]?.().catch(() => {});
}
