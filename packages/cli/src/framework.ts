import { Problem } from './problem.ts';

/** `page` is a page without any build tool. `vanilla` has one, but no framework. */
export const frameworks = ['react', 'vue', 'svelte', 'angular', 'vanilla', 'page'] as const;
export type Framework = (typeof frameworks)[number];

/** React comes last: our components add it to the other projects too. */
const signs: readonly (readonly [name: string, framework: Framework])[] = [
  ['@angular/core', 'angular'],
  ['vue', 'vue'],
  ['nuxt', 'vue'],
  ['svelte', 'svelte'],
  ['react', 'react'],
];

export function readFramework(name: string): Framework {
  const found = frameworks.find((one) => one === name);
  if (found) return found;
  throw new Problem(`There is no framework "${name}" here.`, `Choose ${frameworks.join(', ')}.`);
}

/** Works out what a project is made with. */
export const frameworkOf = (packages: ReadonlySet<string>): Framework =>
  signs.find(([name]) => packages.has(name))?.[1] ?? 'vanilla';
