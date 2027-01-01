/** Deals items out over columns, like cards: 1, 2, 3, 1, 2, 3. */
export const deal = <Item>(items: readonly Item[], columns: number): Item[][] =>
  Array.from({ length: columns }, (_, column) =>
    items.filter((_item, index) => index % columns === column),
  );
