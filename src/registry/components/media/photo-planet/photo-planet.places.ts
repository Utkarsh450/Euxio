export type Vec = readonly [number, number, number];
export interface Tile {
  /** Where its middle is, in radians. */
  lon: number;
  lat: number;
  /** Half of its width and height, as angles at the middle of the planet. */
  wide: number;
  high: number;
  picture: number;
}

/** Rings of pictures, more of them where the planet is wide. The same one is never beside itself. */
export function tilesOf(pictures: number, rings = 7): Tile[] {
  const tiles: Tile[] = [];
  const step = Math.PI / (rings + 0.6);
  for (let ring = 0; ring < rings; ring += 1) {
    const lat = (ring - (rings - 1) / 2) * step;
    const count = Math.max(3, Math.round((2 * Math.PI * Math.cos(lat)) / (step * 1.06)));
    for (let i = 0; i < count; i += 1) {
      tiles.push({
        lat,
        lon: ((i + (ring % 2) * 0.5) / count) * Math.PI * 2,
        wide: (Math.PI / count) * Math.cos(lat) * 0.9,
        high: step * 0.45,
        picture: (i + ring * 2 + (i === count - 1 && count % pictures === 1 ? 1 : 0)) % pictures,
      });
    }
  }
  return tiles;
}

export const pointOf = ({ lon, lat }: Pick<Tile, 'lon' | 'lat'>): Vec => [
  Math.sin(lon) * Math.cos(lat),
  Math.sin(lat),
  Math.cos(lon) * Math.cos(lat),
];

/** Columns of the turn by `yaw` around the axis, then tipped by `tip`. */
export function turnOf(yaw: number, tip: number): readonly [Vec, Vec, Vec] {
  const [cy, sy, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tip), Math.sin(tip)];
  return [
    [cy, sy * st, -sy * ct],
    [0, ct, st],
    [sy, -cy * st, cy * ct],
  ];
}
export const turned = (turn: readonly [Vec, Vec, Vec], [x, y, z]: Vec): Vec => [
  turn[0][0] * x + turn[1][0] * y + turn[2][0] * z,
  turn[0][1] * x + turn[1][1] * y + turn[2][1] * z,
  turn[0][2] * x + turn[1][2] * y + turn[2][2] * z,
];

/** Which picture is at a place on the front, given in parts of the planet. Or -1. */
export function hitAt(
  tiles: readonly Tile[],
  turn: readonly [Vec, Vec, Vec],
  x: number,
  y: number,
): number {
  const far = x * x + y * y;
  if (far > 1) return -1;
  const at: Vec = [x, y, Math.sqrt(1 - far)];
  // Back into the directions of the planet.
  const along = (way: Vec) => way[0] * at[0] + way[1] * at[1] + way[2] * at[2];
  const [px, py, pz] = [along(turn[0]), along(turn[1]), along(turn[2])];
  const lat = Math.asin(Math.max(-1, Math.min(1, py)));
  const lon = Math.atan2(px, pz);
  return tiles.findIndex((tile) => {
    const aside =
      Math.atan2(Math.sin(lon - tile.lon), Math.cos(lon - tile.lon)) * Math.cos(tile.lat);
    return Math.abs(aside) < tile.wide && Math.abs(lat - tile.lat) < tile.high;
  });
}

/** How far to turn so that this tile looks at you, the short way around. */
export function facing(tile: Tile, yaw: number) {
  const off = -tile.lon - yaw;
  return { yaw: yaw + Math.atan2(Math.sin(off), Math.cos(off)), tip: tile.lat };
}
