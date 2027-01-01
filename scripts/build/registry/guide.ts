import { frameworkUsage } from '../../../src/modules/library/frameworks/frameworks.usage.ts';
import type { PropInfo } from './read-props.ts';
import type { RegistryItem } from './registry-item.ts';

/** A cell must stay on one line, and a | would end it. */
const cell = (text: string) => text.replaceAll('|', String.raw`\|`).replaceAll(/\s+/g, ' ');
const code = (text: string) => `\`${cell(text)}\``;

function propsTable(props: readonly PropInfo[]): string {
  if (props.length === 0) return 'It has no props of its own.';
  const rows = props.map(({ name, type, required, default: usual, text }) => {
    const need = required ? 'required' : usual ? code(usual) : 'optional';
    return `| ${code(name)} | ${code(type)} | ${need} | ${cell(text)} |`;
  });
  return ['| Prop | Type | Default | What it does |', '| --- | --- | --- | --- |', ...rows].join(
    '\n',
  );
}

export interface GuideOptions {
  item: RegistryItem;
  /** What to do first with it. */
  hint: string | undefined;
  packageName: string;
}

/** Everything about one component as plain text, for coding agents and other readers of Markdown. */
export function writeGuide({ item, hint, packageName }: GuideOptions): string {
  const { name, title, description, dependencies, files, docs, meta } = item;
  const usage = frameworkUsage(name, { importLine: docs, props: meta.props }, 'react');
  const own = files.filter(({ target }) => target.startsWith(`components/${name}/`));
  const types = own.find(({ target }) => target.endsWith('.types.ts'));
  const packages = dependencies.map((one) => code(one.replace(/(?<=.)@.*$/, '')));
  return `# ${title}

> ${description}.
${hint ? `\nIn use: ${hint}\n` : ''}
## Install

\`\`\`bash
npx ${packageName} add ${name}
\`\`\`

Run it inside the project. It copies the source into the components folder, so the project owns the code. It needs Tailwind CSS 4${packages.length > 0 ? ` and adds ${packages.join(', ')}` : ''}. In Vue, Svelte, Angular, Laravel and plain JavaScript projects the same command adds a version for them.

## Use

\`\`\`tsx
${usage}
\`\`\`

## Props

${propsTable(meta.props)}

${types ? `## Types\n\n\`\`\`ts\n${types.content.trim()}\n\`\`\`\n\n` : ''}## Files

${own.map(({ target }) => `- \`${target}\``).join('\n')}

Shared code goes to \`components/interaction-core\`. Colors come from the theme of the project.
`;
}
