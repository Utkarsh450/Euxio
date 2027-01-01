const NARROW = 460;
const WIDE = 760;

export function columnsFor(width: number): number {
  if (width < NARROW) return 1;
  return width < WIDE ? 2 : 3;
}

/** Deals the items out like cards, so the first ones end up at the top of every column. */
export const deal = <Item>(items: readonly Item[], columns: number): Item[][] =>
  Array.from({ length: columns }, (_, column) =>
    items.filter((_item, index) => index % columns === column),
  ).filter((column) => column.length > 0);

/** How often a column has to be there, so its end never comes into view. */
export const copiesFor = (frame: number, column: number) =>
  column > 0 ? Math.ceil(frame / column) + 1 : 2;
