/** Width of one column of snow, in pixels. */
export const COLUMN = 2;

/** The snow on one edge. All sizes are in pixels. */
export interface Heap {
  heights: Float32Array;
  /** The shape the snow grows towards. */
  limits: Float32Array;
  /** How far the rounded corner drops below the top edge. */
  drops: Float32Array;
}

/** How far a rounded corner has fallen away at `x`. Zero along the straight part. */
export function cornerDrop(x: number, width: number, radius: number): number {
  const inside = Math.min(x, width - x);
  if (inside >= radius) return 0;
  const across = radius - Math.max(0, inside);
  return radius - Math.sqrt(radius * radius - across * across);
}

const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

export function createHeap(width: number, radius: number, random: () => number): Heap {
  const size = Math.max(0, Math.floor(width / COLUMN));
  const heap: Heap = {
    heights: new Float32Array(size),
    limits: new Float32Array(size),
    drops: new Float32Array(size),
  };
  // No two piles are the same: some are thin, others thick.
  const peak = Math.min(15, 6 + width / 60) * (0.7 + 0.4 * random());
  const [a, b, c] = [random() * 6.28, random() * 6.28, random() * 6.28];
  // The wind has pushed more snow to one side.
  const lean = (random() < 0.5 ? -1 : 1) * (0.3 + 0.7 * random());
  const taper = Math.min(width / 4, radius + 26);
  for (let column = 0; column < size; column++) {
    const x = (column + 0.5) * COLUMN;
    const drop = cornerDrop(x, width, radius);
    heap.drops[column] = drop;
    // Wide drifts with smaller lumps on them.
    const drifts = 0.5 + 0.3 * Math.sin(x / 58 + a) + 0.2 * Math.sin(x / 23 + b);
    const lumps = 0.07 * Math.sin(x / 8 + c);
    const wind = 0.8 + 0.8 * lean * (x / width - 0.5);
    // It thins out to nothing before the corner gets steep.
    const edge = smooth((Math.min(x, width - x) - radius * 0.3) / taper);
    heap.limits[column] = Math.max(0, peak * (0.18 + 0.82 * drifts + lumps) * wind * edge);
  }
  // Some snow has already fallen before you arrive.
  heap.heights.set(heap.limits.map((limit) => limit * 0.7));
  return heap;
}

/** Adds a small, soft bump where a flake lands, up to the limit. False if there was no room for more. */
export function addFlake({ heights, limits }: Heap, column: number, size: number): boolean {
  let isHigher = false;
  const reach = 3 + size * 2;
  for (let step = -reach; step <= reach; step++) {
    const at = column + step;
    const height = heights[at];
    if (height === undefined) continue;
    const bump = 0.35 * size * Math.cos((step / (reach + 1)) * (Math.PI / 2)) ** 2;
    const next = Math.max(height, Math.min(limits[at] ?? 0, height + bump));
    if (next - height > 0.01) isHigher = true;
    heights[at] = next;
  }
  return isHigher;
}
