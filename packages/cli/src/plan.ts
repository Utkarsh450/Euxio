import { CORE, readRecord, stateOf } from './files.ts';
import type { LibraryFile, LibraryItem } from './library.types.ts';
import type { Project } from './project.ts';

export interface Plan {
  /** New files, and ours that are out of date. */
  write: LibraryFile[];
  /** Components that stay as they are, because people changed them. */
  kept: string[];
  /** Shared files that stay as they are for the same reason. */
  keptShared: string[];
  packages: string[];
}

/** `motion@^15.0.3` and `@scope/name@^2.0.0` both have their name before the last @. */
const nameOf = (dependency: string) => dependency.slice(0, dependency.lastIndexOf('@'));

const folderOf = ({ target }: LibraryFile) => target.split('/')[0] ?? '';

/** Decides everything before the first file changes. */
export async function makePlan(
  project: Pick<Project, 'components' | 'packages'>,
  items: readonly LibraryItem[],
  overwrite: boolean,
): Promise<Plan> {
  const record = await readRecord(project.components);
  const files = new Map(items.flatMap((item) => item.files.map((file) => [file.target, file])));
  const states = new Map(
    await Promise.all(
      [...files.values()].map(
        async (file) => [file.target, await stateOf(project.components, file, record)] as const,
      ),
    ),
  );
  const changed = [...files.values()].filter(({ target }) => states.get(target) === 'changed');
  // Half of a component could not work, so a changed one is left alone as a whole.
  const kept = overwrite
    ? new Set<string>()
    : new Set(changed.map(folderOf).filter((folder) => folder !== CORE));
  const write = [...files.values()].filter((file) => {
    const state = states.get(file.target);
    if (state === 'same' || kept.has(folderOf(file))) return false;
    return state !== 'changed' || overwrite;
  });
  return {
    write,
    kept: [...kept],
    keptShared: overwrite
      ? []
      : changed.filter((file) => folderOf(file) === CORE).map(({ target }) => target),
    packages: [...new Set(items.flatMap(({ dependencies }) => dependencies))]
      .filter((dependency) => !project.packages.has(nameOf(dependency)))
      .toSorted(),
  };
}
