export interface Spot {
  x: number;
  y: number;
}

export interface Rake extends Spot {
  /** The direction in which it is pulled. */
  angle: number;
}

export interface Stone extends Spot {
  /** Half its width. */
  size: number;
  angle: number;
  /** Uneven edges, as parts of the size. */
  edge: number[];
}

/** The rake hangs behind the hand, so its lines are smooth even when the hand shakes. */
export const HANDLE = 26;
const STEP = 3;

/** Pulls the rake after the hand. Returns every place it passes, close together. */
export function tow(rake: Rake, hand: Spot): Rake[] {
  const way: Rake[] = [];
  let { x, y, angle } = rake;
  for (;;) {
    const awayX = hand.x - x;
    const awayY = hand.y - y;
    const far = Math.hypot(awayX, awayY);
    if (far <= HANDLE) return way;
    const step = Math.min(STEP, far - HANDLE);
    const goal = Math.atan2(awayY, awayX);
    const off = goal - angle;
    angle += (off - Math.round(off / (Math.PI * 2)) * Math.PI * 2) * 0.3;
    x += (awayX / far) * step;
    y += (awayY / far) * step;
    way.push({ x, y, angle });
    if (step < 0.01) return way;
  }
}

export function teethOf({ x, y, angle }: Rake, teeth: number, gap: number): Spot[] {
  return Array.from({ length: teeth }, (_, at) => {
    const off = (at - (teeth - 1) / 2) * gap;
    return { x: x - Math.sin(angle) * off, y: y + Math.cos(angle) * off };
  });
}

export function newStone(place: Spot, size: number, random: () => number): Stone {
  return {
    ...place,
    size,
    angle: random() * Math.PI,
    edge: Array.from({ length: 9 }, () => 0.86 + random() * 0.24),
  };
}

export const stoneAt = (stones: readonly Stone[], { x, y }: Spot) =>
  stones.findLast((stone) => Math.hypot(stone.x - x, stone.y - y) < stone.size + 4);
