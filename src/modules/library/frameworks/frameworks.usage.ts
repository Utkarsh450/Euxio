import type { Framework } from './frameworks.content';

export interface UsageProp {
  name: string;
  type: string;
  required: boolean;
}

export interface Usable {
  /** For example `import { Dock } from '@/components/dock'`. */
  importLine: string;
  props: readonly UsageProp[];
}

const isHandler = (name: string) => /^on[A-Z]/.test(name);
const valueOf = ({ name, type }: UsageProp) => {
  if (isHandler(name)) return `handle${name.slice(2)}`;
  if (type === 'string') return "'…'";
  return type === 'boolean' ? 'true' : name;
};
const pairs = (props: readonly UsageProp[]) =>
  props
    .map((prop) => {
      const value = valueOf(prop);
      return value === prop.name ? value : `${prop.name}: ${value}`;
    })
    .join(', ');
const object = (inside: string) => (inside ? `{ ${inside} }` : '{}');
const dashed = (name: string) => name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function vueAttribute(prop: UsageProp) {
  if (isHandler(prop.name)) return `@${dashed(prop.name.slice(2)).slice(1)}="${valueOf(prop)}"`;
  return prop.type === 'string'
    ? `${dashed(prop.name)}="…"`
    : `:${dashed(prop.name)}="${valueOf(prop)}"`;
}

interface Parts {
  slug: string;
  component: string;
  /** Without `children`. */
  props: readonly UsageProp[];
  /** All props as one object. */
  given: string;
  /** Something to wrap, or nothing. */
  inside: string;
}

function written({ name, type }: UsageProp): string {
  if (type === 'string') return `${name}="…"`;
  if (type === 'boolean') return name;
  return `${name}={${/^on[A-Z]/.test(name) ? `handle${name.slice(2)}` : name}}`;
}

/** The import, and the component with only what it can't do without. */
function reactUsage({ importLine, props }: Usable) {
  const component = /\b[A-Z]\w*/.exec(importLine)?.[0];
  if (!component) return importLine;
  const needed = props.filter(({ required }) => required);
  const attributes = needed.filter(({ name }) => name !== 'children').map(written);
  const hasChildren = attributes.length < needed.length;
  const inside =
    attributes.length > 0 ? `\n${attributes.map((line) => `  ${line}`).join('\n')}\n` : '';
  const markup = hasChildren
    ? `<${component}${inside}>\n  …\n</${component}>`
    : `<${component}${inside || ' '}/>`;
  return `${importLine.replace(/;?\s*$/, ';')}\n\n${markup}`;
}

const core = './components/interaction-core';

const vueUsage = ({ slug, component, props, inside }: Parts) => {
  const attributes = props.map((prop) => `\n    ${vueAttribute(prop)}`).join('');
  const open = `<${component}${attributes}${attributes ? '\n  ' : ''}`;
  const markup = inside
    ? `${open}>\n    …\n  </${component}>`
    : `${open}${attributes ? '' : ' '}/>`;
  return `<script setup>
import { ${component} } from './components/${slug}/vue';
</script>

<template>
  ${markup}
</template>`;
};

const svelteUsage = ({ slug, component, props, given, inside }: Parts) => {
  const action = component.charAt(0).toLowerCase() + component.slice(1);
  return `<script>
  import { ${action} } from './components/${slug}/svelte';
</script>

<div use:${action}${props.length > 0 ? `={${given}}` : ''}>${inside}</div>`;
};

const angularUsage = ({ slug, component, given, inside }: Parts) =>
  `import { ${component} } from './components/${slug}';
import { ShowComponent } from '${core}/angular';

@Component({
  selector: 'app-example',
  imports: [ShowComponent],
  template: \`<div [component]="${component}" [props]="props">${inside}</div>\`,
})
export class Example {
  ${component} = ${component};
  props = ${given};
}`;

const vanillaUsage = ({ slug, component, given }: Parts) =>
  `import { ${component} } from './components/${slug}';
import { mount } from '${core}/mount';

const shown = mount(${component}, document.querySelector('#place'), ${given});

// Later: shown.update({ … }) or shown.unmount()`;

const pageUsage = ({ slug, component, given, inside }: Parts) =>
  `<link rel="stylesheet" href="components/interaction-core/styles.css" />

<div id="place">${inside}</div>

<script type="module">
  import { ${component}, mount } from './components/${slug}/${slug}.js';

  mount(${component}, document.querySelector('#place'), ${given});
</script>`;

/** Blade writes the place, and the script of the page fills it. */
const laravelUsage = ({ slug, component, given, inside }: Parts) =>
  `{{-- resources/views/welcome.blade.php, with @vite(['resources/css/app.css', 'resources/js/app.js']) --}}
<div id="place">${inside}</div>

// resources/js/app.js
import { ${component} } from './components/${slug}';
import { mount } from '${core}/mount';

const place = document.querySelector('#place');
if (place) mount(${component}, place, ${given});`;

const writers: Readonly<Record<Exclude<Framework, 'react' | 'next'>, (parts: Parts) => string>> = {
  laravel: laravelUsage,
  vue: vueUsage,
  svelte: svelteUsage,
  angular: angularUsage,
  vanilla: vanillaUsage,
  page: pageUsage,
};

/** The shortest way to use a component in each framework, with only what it can't do without. */
export function frameworkUsage(slug: string, source: Usable, framework: Framework): string {
  const component = /\b[A-Z]\w*/.exec(source.importLine)?.[0];
  if (framework === 'react' || !component) {
    // A new Vite project does not know the short @ address.
    return reactUsage({ ...source, importLine: source.importLine.replace("'@/", "'./") });
  }
  if (framework === 'next') {
    // A server component cannot hand over functions.
    const needsClient = source.props.some(({ name, required }) => required && isHandler(name));
    return `${needsClient ? "'use client';\n\n" : ''}${reactUsage(source)}`;
  }
  const needed = source.props.filter(({ required }) => required);
  const props = needed.filter(({ name }) => name !== 'children');
  return writers[framework]({
    slug,
    component,
    props,
    given: object(pairs(props)),
    inside: props.length < needed.length ? '\n  …\n' : '',
  });
}
