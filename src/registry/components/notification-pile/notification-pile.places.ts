export const ROW = 64;
const GAP = 8;
/** How far a message sticks out from under the one before it. */
const PEEK = 9;
const PEEKING = 2;

/** Where a message is: in the pile, or in the list. */
export function placeOf(index: number, open: boolean) {
  if (open) return { y: index * (ROW + GAP), scale: 1, opacity: 1 };
  const depth = Math.min(index, PEEKING);
  return { y: depth * PEEK, scale: 1 - depth * 0.06, opacity: index > PEEKING ? 0 : 1 };
}

export function heightOf(count: number, open: boolean): number {
  if (count === 0) return ROW;
  return open ? count * (ROW + GAP) - GAP : ROW + Math.min(count - 1, PEEKING) * PEEK;
}

/** Far enough or fast enough to let go of it. 0 means it springs back. */
export function flickDirection(offset: number, velocity: number): -1 | 0 | 1 {
  if (Math.abs(offset) < 110 && Math.abs(velocity) < 500) return 0;
  return (Math.abs(velocity) >= 500 ? velocity : offset) > 0 ? 1 : -1;
}

/** The message that gets the focus when the one at `index` goes. */
export const neighborOf = <Item>(items: readonly Item[], index: number): Item | undefined =>
  items[index + 1] ?? items[index - 1];
