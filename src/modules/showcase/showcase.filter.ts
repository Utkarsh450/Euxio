/** What a component can be: a single control, a larger piece for a whole task, or a small live tile. */
export type Group = 'components' | 'blocks' | 'widgets';

export const inGroup = <Item extends { group: Group }>(items: readonly Item[], group: Group) =>
  items.filter((item) => item.group === group);
