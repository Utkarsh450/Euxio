import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CORE, writeFiles } from './files.ts';
import type { Framework } from './framework.ts';
import { checkNames, readIndex, readItems, readShared, readTheme } from './library.ts';
import type { LibraryItem } from './library.types.ts';
import { addPackages } from './packages.ts';
import { makePlan } from './plan.ts';
import { Problem } from './problem.ts';
import { readProject, type Project } from './project.ts';
import { linkTheme, themeFor } from './theme.ts';

export interface AddOptions {
  folder: string;
  names: readonly string[];
  all: boolean;
  overwrite: boolean;
  dryRun: boolean;
  install: boolean;
  /** Keeps the package manager out of the normal output. */
  quiet?: boolean;
  componentsPath?: string;
  framework?: Framework;
  say: (line: string) => void;
}

/** Our colors, and the style sheet that loads them. Ready files bring their own. */
async function readColors({ styles, components }: Project) {
  if (styles === null) return null;
  const css = await readFile(styles, 'utf8');
  const target = `${CORE}/theme.css`;
  const item: LibraryItem = {
    name: CORE,
    components: [],
    dependencies: [],
    usage: '',
    files: [{ target, content: themeFor(await readTheme(), css) }],
  };
  const linked = linkTheme(css, styles, path.join(components, target));
  return { item, styles, linked: linked === css ? null : linked };
}

export async function add(options: AddOptions) {
  const { folder, all, overwrite, dryRun, install, say } = options;
  const names = all ? (await readIndex()).map(({ name }) => name) : options.names;
  if (names.length === 0) {
    throw new Problem('Which component?', 'For example: add dock. Run "list" to see all of them.');
  }
  await checkNames(names);
  const project = await readProject(folder, options);
  const [items, shared, colors] = await Promise.all([
    readItems(names, project.framework),
    readShared(project.framework, project.packages.has('typescript')),
    readColors(project),
  ]);
  const plan = await makePlan(
    project,
    [...items, ...shared, ...(colors ? [colors.item] : [])],
    overwrite,
  );
  const shown = (file: string) => path.relative(project.root, file).split(path.sep).join('/');

  if (dryRun) {
    for (const { target } of plan.write)
      say(`Would write ${shown(path.join(project.components, target))}`);
    if (colors?.linked) say(`Would add one line to ${shown(colors.styles)}`);
    if (plan.packages.length > 0) say(`Would add ${plan.packages.join(', ')}`);
    return;
  }

  // Packages come first: when they fail, the project is still as it was.
  if (install && plan.packages.length > 0) {
    await addPackages(project.root, project.manager, plan.packages, options.quiet);
  }
  if (plan.write.length > 0) await writeFiles(project.components, plan.write);
  if (colors?.linked) await writeFile(colors.styles, colors.linked);

  for (const item of items) {
    if (plan.kept.includes(item.name)) {
      say(
        `• ${item.name} has your own changes, so it stays as it is. Use --overwrite to replace it.`,
      );
    } else say(`✔ ${item.name} is in ${shown(path.join(project.components, item.name))}`);
  }
  for (const file of plan.keptShared) {
    say(`• ${file} has your own changes, so it stays as it is. Use --overwrite to replace it.`);
  }
  if (!install && plan.packages.length > 0) say(`Still needed: ${plan.packages.join(' ')}`);
  const [first] = items;
  if (items.length === 1 && first) say(`\n  ${first.usage}`);
}
