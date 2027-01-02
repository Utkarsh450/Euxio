/** The size of the picture in large pixels, and where the sea and the rail begin. */
export const WIDE = 240;
export const HIGH = 150;
export const SEA = 97;
export const RAIL = 126;

export function hash(a: number, b = 0): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43_758.5453;
  return value - Math.floor(value);
}
/** All random heights once. A picture asks for a hundred thousand of them. */
const heights = Float32Array.from({ length: 65_536 }, (_, i) => hash(i & 255, i >> 8));
export function noise(x: number, y = 0): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = x - i;
  const g = y - j;
  const u = f * f * (3 - 2 * f);
  const v = g * g * (3 - 2 * g);
  const row = (j & 255) << 8;
  const next = ((j + 1) & 255) << 8;
  const left = i & 255;
  const right = (i + 1) & 255;
  const upper = (heights[row + left] ?? 0) * (1 - u) + (heights[row + right] ?? 0) * u;
  const lower = (heights[next + left] ?? 0) * (1 - u) + (heights[next + right] ?? 0) * u;
  return upper * (1 - v) + lower * v;
}
const hump = (x: number, middle: number, wide: number) => Math.exp(-(((x - middle) / wide) ** 2));

/** Where the ground is above this place. In the sea it is below the water. */
export const groundAt = (x: number): number =>
  SEA +
  9 -
  hump(x, 172, 27) * 42 -
  hump(x, 118, 34) * 20 -
  hump(x, 214, 20) * 15 -
  hump(x, 84, 14) * 7 +
  (noise(x * 0.16) - 0.5) * 5 +
  (noise(x * 0.5, 4) - 0.5) * 2;
export const hillsAt = (x: number): number =>
  SEA - 9 - noise(x * 0.021, 9) * 27 - noise(x * 0.07, 2) * 9 - noise(x * 0.25, 5) * 2;

export interface Tree {
  x: number;
  y: number;
  size: number;
  isPine: boolean;
  dice: number;
}
export interface House {
  x: number;
  y: number;
  wide: number;
  high: number;
}
/** Where the lighthouse stands. */
export const LIGHT = { x: 172, high: 31 } as const;

/** Everything that grows and stands there, always in the same places. The far ones come first. */
export function settle(): { trees: readonly Tree[]; houses: readonly House[] } {
  const houses = [97, 110, 125, 139].map((x, i) => ({
    x,
    y: Math.round(groundAt(x + 4)) + 2,
    wide: 8 + (i % 2) * 2,
    high: 6 + ((i * 2) % 3),
  }));
  const trees: Tree[] = [];
  for (let i = 0; i < 74; i += 1) {
    const x = 74 + hash(i, 1) * 160;
    const top = groundAt(x);
    if (top > SEA - 1) continue;
    const isHome = houses.some((house) => x > house.x - 4 && x < house.x + house.wide + 4);
    const down = hash(i, 2) * Math.max(0, SEA - top - 2) * 0.86;
    if (Math.abs(x - LIGHT.x) < 8 && down < 6) continue;
    if (isHome && down < 9) continue;
    trees.push({
      x: Math.round(x),
      y: Math.round(top + down) + 1,
      size: 4 + hash(i, 3) * 4.4,
      isPine: hash(i, 4) < 0.36 || x > 198,
      dice: hash(i, 5),
    });
  }
  return { houses, trees: trees.toSorted((a, b) => a.y - b.y) };
}

/** One small sign for each month, nine by nine. */
export const signs: readonly string[] = [
  // snow
  '....#.....#..#..#...#.#.#.....###...#########...###.....#.#.#...#..#..#.....#....',
  // heart
  '..........##...##.####.######################.#######...#####.....###.......#....',
  // drop
  '....#........#.......###......###.....#####...#######..#######..#######...#####..',
  // flower
  '...##......####.....#######.####.######...######.####.#######.....####......##...',
  // tulip
  '..........#..#..#..##.#.##..#######...#####.....###.......#......#.#.#.....###...',
  // boat
  '....#........##.......###......####.....#####....#....#########.#######...#####..',
  // burst
  '....#....#...#...#.#..#..#....#.#...###...###...#.#....#..#..#.#...#...#....#....',
  // star
  '....#........#.......###...#########.#######...#####....#####...###.###..#.....#.',
  // balloon
  '..#####...#######.##################.#######...#####.....#.#......###......###...',
  // leaf
  '.......##.....####...#####...######..######...#####....####....#.................',
  // rain
  '...###....#######.##################...........#..#..#.#..#..#..........#..#..#..',
  // tree
  '....#.......###......###.....#####....#####...#######..#######.#########....#....',
];
