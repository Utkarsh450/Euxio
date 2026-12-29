export interface Spot {
  x: number;
  y: number;
}

export interface Shard {
  /** The corners, in the picture. */
  corners: Spot[];
  middle: Spot;
  /** How far it is from its place, and how it is turned. */
  x: number;
  y: number;
  angle: number;
  speedX: number;
  speedY: number;
  spin: number;
}

interface Size {
  width: number;
  height: number;
}

const SPOKES = 15;
/** Where the rings of cracks are, as parts of the longest way to a corner. */
const RINGS = [0, 0.09, 0.22, 0.42, 0.7, 1.25];
const FALL = 1500;

const middleOf = (corners: readonly Spot[]) => ({
  x: corners.reduce((sum, { x }) => sum + x, 0) / corners.length,
  y: corners.reduce((sum, { y }) => sum + y, 0) / corners.length,
});

/** Cuts away what lies outside of the picture, one side after the other. */
function trim(corners: readonly Spot[], { width, height }: Size): Spot[] {
  const sides: ((spot: Spot) => number)[] = [
    ({ x }) => x,
    ({ x }) => width - x,
    ({ y }) => y,
    ({ y }) => height - y,
  ];
  let kept = [...corners];
  for (const room of sides) {
    const next: Spot[] = [];
    for (const [at, to] of kept.entries()) {
      const from = kept.at(at - 1) ?? to;
      const [before, after] = [room(from), room(to)];
      if (before >= 0 !== after >= 0) {
        const part = before / (before - after);
        next.push({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part });
      }
      if (after >= 0) next.push(to);
    }
    kept = next;
  }
  return kept;
}

/** Glass breaks in spokes and rings around the place that was hit. */
export function crack(size: Size, hit: Spot, random: () => number): Shard[] {
  const reach = Math.max(
    ...[0, size.width].flatMap((x) =>
      [0, size.height].map((y) => Math.hypot(x - hit.x, y - hit.y)),
    ),
  );
  const start = random() * Math.PI;
  const turns = Array.from(
    { length: SPOKES },
    (_, at) => start + ((at + (random() - 0.5) * 0.7) / SPOKES) * Math.PI * 2,
  );
  const nodes = RINGS.map((ring, row) =>
    turns.map((turn) => {
      const outside = row === RINGS.length - 1;
      const far = ring * reach * (outside ? 1.2 : 0.75 + random() * 0.5);
      const bent = turn + (outside ? 0 : (random() - 0.5) * 0.12);
      return { x: hit.x + Math.cos(bent) * far, y: hit.y + Math.sin(bent) * far };
    }),
  );
  return nodes.slice(1).flatMap((outer, row) =>
    outer.flatMap((_, at) => {
      const next = (at + 1) % SPOKES;
      const inner = nodes[row] ?? outer;
      const all = [inner[at], outer[at], outer[next], ...(row === 0 ? [] : [inner[next]])];
      const corners = trim(
        all.filter((corner) => corner !== undefined),
        size,
      );
      if (corners.length < 3) return [];
      const middle = middleOf(corners);
      return [{ corners, middle, x: 0, y: 0, angle: 0, speedX: 0, speedY: 0, spin: 0 }];
    }),
  );
}

/** Throws the pieces away from the hit, the near ones the hardest. */
export function throwShards(
  shards: readonly Shard[],
  hit: Spot,
  { width, height }: Size,
  force: number,
  random: () => number,
) {
  const reach = Math.hypot(width, height);
  for (const shard of shards) {
    const x = shard.middle.x - hit.x;
    const y = shard.middle.y - hit.y;
    const far = Math.hypot(x, y) || 1;
    const speed = force * (180 + 620 * (1 - far / reach) ** 2) * (0.7 + random() * 0.6);
    shard.speedX += (x / far) * speed;
    shard.speedY += (y / far) * speed - 260 * force;
    shard.spin += (random() - 0.5) * 9 * force;
  }
}

export function fallShard(shard: Shard, seconds: number) {
  const slower = Math.exp(-0.9 * seconds);
  shard.speedX *= slower;
  shard.speedY = shard.speedY * slower + FALL * seconds;
  shard.x += shard.speedX * seconds;
  shard.y += shard.speedY * seconds;
  shard.angle += shard.spin * seconds;
}

/** Pulls a piece back to its place without swinging past it. Returns whether it is still away. */
export function mendShard(shard: Shard, seconds: number): boolean {
  const steps = Math.max(1, Math.round(seconds * 240));
  const time = seconds / steps;
  // Whole turns do not matter.
  shard.angle -= Math.round(shard.angle / (Math.PI * 2)) * Math.PI * 2;
  for (let step = 0; step < steps; step += 1) {
    shard.speedX += (-shard.x * 62 - shard.speedX * 15) * time;
    shard.speedY += (-shard.y * 62 - shard.speedY * 15) * time;
    shard.spin += (-shard.angle * 62 - shard.spin * 15) * time;
    shard.x += shard.speedX * time;
    shard.y += shard.speedY * time;
    shard.angle += shard.spin * time;
  }
  const off = Math.hypot(shard.x, shard.y) + Math.abs(shard.angle) * 60;
  return off + Math.hypot(shard.speedX, shard.speedY) * 0.05 > 0.4;
}
