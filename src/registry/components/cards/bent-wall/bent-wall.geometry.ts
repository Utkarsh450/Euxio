export interface Size {
  width: number;
  height: number;
}
export interface Place {
  x: number;
  y: number;
}

/** The middle of a tile, counted from the middle of the wall. A last row that isn't full is centered. */
export function placeOf(
  index: number,
  { count, columns, gap }: { count: number; columns: number; gap: number },
  tile: Size,
): Place {
  const wide = Math.max(1, Math.min(columns, count));
  const rows = Math.ceil(count / wide);
  const row = Math.floor(index / wide);
  const inRow = row === rows - 1 ? count - row * wide : wide;
  return {
    x: ((index % wide) - (inRow - 1) / 2) * (tile.width + gap),
    y: (row - (rows - 1) / 2) * (tile.height + gap),
  };
}

/** `sides` are the middles of the tiles. A bit of room stays behind the last one. */
const far = (sides: readonly number[], size: number, room: number) =>
  Math.max(0, Math.max(0, ...sides.map(Math.abs)) + size * 0.75 - room / 2);

/** How far the view may move from the middle of the wall: until the outer tiles stand well inside it. */
export function reachOf(places: readonly Place[], tile: Size, view: Size): Place {
  return {
    x: far(
      places.map(({ x }) => x),
      tile.width,
      view.width,
    ),
    y: far(
      places.map(({ y }) => y),
      tile.height,
      view.height,
    ),
  };
}

export const within = (value: number, reach: number) => Math.max(-reach, Math.min(reach, value));

/** A place on the wall seen from its inside: the edges turn to you and come closer. `u` and `v` are 1 at the edge of the view. */
export function bendAt(u: number, v: number, bend: number) {
  const [across, down] = [within(u, 1.6), within(v, 1.6)];
  return {
    turnY: -across * bend * 26,
    turnX: down * bend * 20,
    deep: (across * across + down * down) * bend * 70,
  };
}
