export interface Spot {
  x: number;
  y: number;
}

/** Seconds for one slow circle. */
const ROUND = 7;

/** Where the echoes swing to: away from the pointer, further when it is further, never past 1. */
export function awayFrom(pointer: Spot, middle: Spot, reach: number): Spot {
  const x = middle.x - pointer.x;
  const y = middle.y - pointer.y;
  const far = Math.hypot(x, y);
  if (far === 0) return { x: 0, y: 0 };
  const strength = Math.tanh(far / Math.max(1, reach)) / far;
  return { x: x * strength, y: y * strength };
}

export function circling(time: number): Spot {
  const turn = (time / ROUND) * Math.PI * 2;
  return { x: Math.cos(turn) * 0.7, y: Math.sin(turn) * 0.7 };
}

/** How fast an echo follows. The last one is the slowest, so a fast hand draws a curve. */
export const paceOf = (echo: number, count: number) => 16 - 11 * ((echo + 1) / count);

export interface Spring {
  value: number;
  speed: number;
}

/** A tap widens the echoes, and they swing back to 1. */
export function swingBack({ value, speed }: Spring, seconds: number): Spring {
  const steps = Math.max(1, Math.round(seconds * 240));
  const time = seconds / steps;
  for (let step = 0; step < steps; step += 1) {
    speed += ((1 - value) * 170 - speed * 11) * time;
    value += speed * time;
  }
  return Math.abs(value - 1) + Math.abs(speed) < 0.004 ? { value: 1, speed: 0 } : { value, speed };
}
