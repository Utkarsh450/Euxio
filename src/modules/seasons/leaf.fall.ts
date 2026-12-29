/** One falling leaf. Sizes are in pixels and speeds in pixels per second. */
export interface Leaf {
  /** From 0 to 1 across the sky. */
  x: number;
  y: number;
  /** 0 is far away and 1 is close. */
  depth: number;
  shape: number;
  color: number;
  phase: number;
  spin: number;
  /** What the pointer gave it: extra speed, and how far that has turned it. */
  vx: number;
  vy: number;
  whirl: number;
  turned: number;
  /** Thrown up from a pile. It is gone when it has fallen out of the picture. */
  once: boolean;
}

/** Room above and below, so a leaf never appears or ends inside the picture. */
const MARGIN = 40;
/** Pixels of sky for one leaf, at a density of 1. */
const AREA = 7000;

const calm = { vx: 0, vy: 0, whirl: 0, turned: 0, once: false };

export function createFall(
  { width, height }: { width: number; height: number },
  density: number,
  random: () => number,
): Leaf[] {
  const count = Math.max(4, Math.round((width * height * density) / AREA));
  const leaves = Array.from({ length: count }, (_, at) => ({
    // One in every strip of the sky, so there are no crowds and no holes.
    x: (at + random()) / count,
    y: random() * (height + MARGIN * 2) - MARGIN,
    depth: random(),
    shape: random(),
    color: random(),
    phase: random() * Math.PI * 2,
    spin: (random() < 0.5 ? -1 : 1) * (0.25 + random() * 0.5),
    ...calm,
  }));
  // The close ones are drawn last, in front of the others.
  return leaves.toSorted((a, b) => a.depth - b.depth);
}

/** A leaf that flies up from a pile, in the size of the sky. */
export function thrownLeaf(
  { x, y, vx, vy }: { x: number; y: number; vx: number; vy: number },
  random: () => number,
): Leaf {
  return {
    x,
    y,
    depth: 0.4 + random() * 0.6,
    shape: random(),
    color: random(),
    phase: random() * Math.PI * 2,
    spin: (random() < 0.5 ? -1 : 1) * (0.25 + random() * 0.5),
    vx: vx + (random() - 0.5) * 160,
    vy: vy * (0.7 + random() * 0.6),
    whirl: (random() - 0.5) * 8,
    turned: 0,
    once: true,
  };
}

/** Lets a leaf sink. Below the picture it starts again above it, somewhere else. */
export function sink(
  leaf: Leaf,
  seconds: number,
  { width, height }: { width: number; height: number },
  random: () => number,
) {
  leaf.x += (leaf.vx * seconds) / width;
  leaf.y += (16 + leaf.depth * 38 + leaf.vy) * seconds;
  leaf.turned += leaf.whirl * seconds;
  // The air slows it down until it only falls again.
  const slower = Math.exp(-1.9 * seconds);
  leaf.vx *= slower;
  leaf.vy *= slower;
  leaf.whirl *= slower;
  // Blown out at one side, it comes back at the other.
  const beside = (MARGIN * 2) / width;
  if (leaf.x < -beside) leaf.x = 1 + beside;
  else if (leaf.x > 1 + beside) leaf.x = -beside;
  leaf.y = Math.max(leaf.y, -MARGIN * 3);
  if (leaf.once || leaf.y <= height + MARGIN) return;
  leaf.y -= height + MARGIN * 2;
  leaf.x = random();
}

/** How a leaf looks at its distance: the size of its blocks in pixels, and how clear it is. */
export function distanceLook(depth: number): { block: number; clear: number } {
  const block = depth > 0.88 ? 4 : depth > 0.45 ? 3 : 2;
  return { block, clear: 0.32 + depth * 0.68 };
}

/** Every leaf swings around its own line. This moves the line, so the leaf itself is at the point. */
export function startAt(
  leaf: Leaf,
  { x, y }: { x: number; y: number },
  time: number,
  width: number,
): Leaf {
  const pose = poseOf(leaf, time, width);
  return { ...leaf, x: leaf.x + (x - pose.x) / width, y: leaf.y + y - pose.y };
}

/** Where a leaf is and how it lies in the air. It swings from side to side and tumbles. */
export function poseOf(leaf: Leaf, time: number, width: number) {
  const swing = time * (0.7 + leaf.depth * 0.3) + leaf.phase;
  // A slow wind that all of them feel, the close ones more.
  const wind = (Math.sin(time * 0.17) + 0.5 * Math.sin(time * 0.41)) * (14 + leaf.depth * 22);
  return {
    x: leaf.x * width + Math.sin(swing) * (16 + leaf.depth * 18) + wind,
    y: leaf.y + Math.cos(swing * 2) * 5,
    angle: leaf.phase + leaf.turned + time * leaf.spin + Math.cos(swing) * 0.6,
    open: Math.abs(Math.cos(swing * 0.8 + leaf.phase)),
  };
}
