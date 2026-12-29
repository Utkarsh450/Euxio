/** The three types: single controls, larger pieces that carry a whole task, and whole designs. */
export const groups = [
  { value: 'components', label: 'Components' },
  { value: 'blocks', label: 'Blocks' },
  { value: 'inspirational', label: 'Inspirational' },
] as const;

export type Tab = (typeof groups)[number]['value'];

/** What a component can be. Widgets are only on the components page, not in a tab. */
export type Group = Exclude<Tab, 'inspirational'> | 'widgets';

export const defaultGroup: Tab = 'components';

interface Grouped {
  slug: string;
  group: Group;
}

const tab = (name: string | null | undefined) => groups.find(({ value }) => value === name)?.value;

/** A link to one component opens its tab. Unknown values in the address open the first tab. */
export function chooseGroup(items: readonly Grouped[], show: string | null, hash: string): Tab {
  const linked = items.find(({ slug }) => `#${slug}` === hash)?.group;
  return tab(linked) ?? tab(show) ?? defaultGroup;
}

export const inGroup = <Item extends { group: Group }>(items: readonly Item[], group: Group) =>
  items.filter((item) => item.group === group);
