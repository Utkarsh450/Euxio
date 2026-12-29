import { CORE } from './files.ts';
import type { Framework } from './framework.ts';
import type { LibraryFile, LibraryItem } from './library.types.ts';

type Named = Pick<LibraryItem, 'name' | 'components'>;

const lines = (text: readonly string[]) => `${text.join('\n')}\n`;
const actionName = (component: string) => component.charAt(0).toLowerCase() + component.slice(1);

const own = (component: string) => `Own${component}`;

/** The small file that makes a component feel at home in Vue or Svelte. */
export function entryFiles({ name, components }: Named, framework: Framework): LibraryFile[] {
  const list = components.join(', ');
  if (framework === 'vue') {
    const renamed = components.map((component) => `${component} as ${own(component)}`).join(', ');
    return [
      {
        target: `${name}/vue.js`,
        content: lines([
          `import { toVue } from '../${CORE}/vue';`,
          `import { ${renamed} } from './index';`,
          '',
          ...components.map((one) => `export const ${one} = toVue(${own(one)}, '${one}');`),
        ]),
      },
      {
        target: `${name}/vue.d.ts`,
        content: lines([
          `import type { toVue } from '../${CORE}/vue';`,
          `import type { ComponentProps } from 'react';`,
          `import type { ${renamed} } from './index';`,
          '',
          ...components.map(
            (one) =>
              `export declare const ${one}: ReturnType<typeof toVue<ComponentProps<typeof ${own(one)}>>>;`,
          ),
        ]),
      },
    ];
  }
  if (framework === 'svelte') {
    return [
      {
        target: `${name}/svelte.js`,
        content: lines([
          `import { toAction } from '../${CORE}/svelte';`,
          `import { ${list} } from './index';`,
          '',
          ...components.map((one) => `export const ${actionName(one)} = toAction(${one});`),
        ]),
      },
      {
        target: `${name}/svelte.d.ts`,
        content: lines([
          `import type { toAction } from '../${CORE}/svelte';`,
          `import type { ComponentProps } from 'react';`,
          `import type { ${list} } from './index';`,
          '',
          ...components.map(
            (one) =>
              `export declare const ${actionName(one)}: ReturnType<typeof toAction<ComponentProps<typeof ${one}>>>;`,
          ),
        ]),
      },
    ];
  }
  return [];
}

/** The lines people write to use it. */
export function usageFor({ name, components, usage }: LibraryItem, framework: Framework): string {
  const [first = ''] = components;
  const all = components.join(', ');
  const usages: Record<Framework, readonly string[]> = {
    react: [usage],
    vue: [`import { ${all} } from './components/${name}/vue'`],
    svelte: [
      `import { ${components.map(actionName).join(', ')} } from './components/${name}/svelte'`,
      `<div use:${actionName(first)}={{ }}></div>`,
    ],
    angular: [
      `import { ${all} } from './components/${name}'`,
      `import { ShowComponent } from './components/${CORE}/angular'`,
      `<div [component]="${first}" [props]="{ }"></div>`,
    ],
    vanilla: [
      `import { ${all} } from './components/${name}'`,
      `import { mount } from './components/${CORE}/mount'`,
      `mount(${first}, element, { })`,
    ],
    page: [
      `<link rel="stylesheet" href="components/${CORE}/styles.css">`,
      '<script type="module">',
      `  import { ${first}, mount } from './components/${name}/${name}.js'`,
      `  mount(${first}, element, { })`,
      '</script>',
    ],
  };
  return usages[framework].join('\n  ');
}
