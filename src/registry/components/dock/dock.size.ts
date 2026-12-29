export const REST = 44;
export const BIG = 72;
export const GAP = 8;
/** How far from the pointer icons still grow, in pixels. */
const REACH = 130;

/** The middle of an icon at rest, counted from the middle of the dock. */
export const restingPlace = (index: number, count: number) =>
  (index - (count - 1) / 2) * (REST + GAP);

/** A smooth hill: biggest under the pointer, normal at `REACH`. */
export function sizeAt(distance: number): number {
  const near = Math.abs(distance) / REACH;
  if (!(near < 1)) return REST;
  return REST + (BIG - REST) * (Math.cos(near * Math.PI) + 1) * 0.5;
}
