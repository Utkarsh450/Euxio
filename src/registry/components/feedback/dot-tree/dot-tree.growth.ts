export interface TreePoint {
  /** From the foot of the trunk. The whole tree is about 1 high. */
  x: number;
  y: number;
  /** How far the wind moves it. */
  sways: number;
  /** From which value on it is there. */
  born: number;
  isLeaf: boolean;
  /** A number of its own, from 0 to 1. */
  tone: number;
}

/** The same numbers for the same seed, so that a tree stays itself. */
export function chanceOf(seed: number): () => number {
  let now = (seed * 2_654_435_761) >>> 0;
  return () => {
    now = (now + 0x6d_2b_79_f5) >>> 0;
    let mixed = Math.imul(now ^ (now >>> 15), 1 | now);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** A tree as points, each with the moment it is born: first the trunk, then branches, then leaves. */
export function growTree(seed: number): readonly TreePoint[] {
  const chance = chanceOf(seed);
  const wood: TreePoint[] = [];
  const tips: { x: number; y: number; path: number; size: number }[] = [];
  let longest = 0;

  function branch(
    x: number,
    y: number,
    angle: number,
    length: number,
    depth: number,
    path: number,
  ) {
    const steps = Math.ceil(length / 0.011);
    const wide = 0.036 * (depth / 6) ** 2.5;
    const bend = (chance() - 0.5) * 0.5;
    let [atX, atY, to] = [x, y, angle];
    for (let i = 0; i < steps; i += 1) {
      to += bend / steps;
      atX += Math.sin(to) * (length / steps);
      atY += Math.cos(to) * (length / steps);
      // The trunk grows wider toward the ground.
      const foot = depth === 6 ? 1 + 1.3 * (1 - i / steps) ** 3 : 1;
      const count = 1 + Math.round(wide * foot * 110);
      for (let j = 0; j < count; j += 1) {
        const aside = count === 1 ? 0 : (j / (count - 1) - 0.5) * 2 * wide * foot;
        wood.push({
          x: atX + Math.cos(to) * aside,
          y: atY - Math.sin(to) * aside,
          sways: atY ** 1.6 * 0.055,
          born: path + (i / steps) * length,
          isLeaf: false,
          // Lit from the left.
          tone: Math.max(
            0,
            Math.min(1, 0.5 - aside / (wide * foot + 0.004) / 2 + (chance() - 0.5) * 0.3),
          ),
        });
      }
    }
    const end = path + length;
    longest = Math.max(longest, end);
    if (depth <= 3) tips.push({ x: atX, y: atY, path: end, size: 0.06 + depth * 0.014 });
    if (depth <= 1) return;
    const count = depth > 4 ? 3 : 2;
    for (let i = 0; i < count; i += 1) {
      const side = (i / (count - 1)) * 2 - 1;
      const turn = side * (0.5 + chance() * 0.22) + (chance() - 0.5) * 0.2;
      branch(atX, atY, to * 0.62 + turn, length * (0.68 + chance() * 0.14), depth - 1, end);
    }
  }
  branch(0, 0, (chance() - 0.5) * 0.16, 0.27, 6, 0);

  const leaves = tips.flatMap(({ x, y, path, size }) =>
    Array.from({ length: 24 }, (): TreePoint => {
      const way = chance() * Math.PI * 2;
      const far = Math.sqrt(chance()) * size;
      return {
        x: x + Math.cos(way) * far * 1.15,
        y: y + Math.sin(way) * far,
        sways: Math.max(0, y) ** 1.5 * 0.075,
        born: 0.05 + (path / longest) * 0.2 + chance() * 0.72,
        isLeaf: true,
        tone: Math.max(
          0,
          Math.min(1, 0.5 + (Math.sin(way) * far) / size / 2 + (chance() - 0.5) * 0.4),
        ),
      };
    }),
  );
  return [...wood.map((point) => ({ ...point, born: (point.born / longest) * 0.24 })), ...leaves];
}

/** A young tree is small as a whole, and not only short of branches. */
export const sizeAt = (grown: number) => 0.3 + 0.7 * Math.max(0, grown) ** 0.75;
