import type { ComponentGroup } from '@/registry/demo-kit';

export type Group = ComponentGroup;

export const inGroup = <Item extends { group: Group }>(items: readonly Item[], group: Group) =>
  items.filter((item) => item.group === group);
