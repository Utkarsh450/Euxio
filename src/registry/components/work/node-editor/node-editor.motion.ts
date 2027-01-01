import { swing, type Swinging } from '@/registry/core/stage-loop';
import type { Spot } from './node-editor.graph';

/** Something that is on its way to a spot, on both axes. */
export interface Floating {
  x: Swinging;
  y: Swinging;
}
export const floatAt = ({ x, y }: Spot): Floating => ({
  x: { at: x, speed: 0 },
  y: { at: y, speed: 0 },
});
export const spotOf = ({ x, y }: Floating): Spot => ({ x: x.at, y: y.at });

/** In the hand it follows at once. Moved by a key or put down, it glides. */
export const inHand = { stiff: 900, calm: 52 } as const;
export const onBoard = { stiff: 260, calm: 27 } as const;
/** A cord hangs loosely, and swings a few times. */
export const cord = { stiff: 130, calm: 8.5 } as const;
/** A wire that was let go jumps back to where it came from. */
export const letGo = { stiff: 240, calm: 21 } as const;

/** Returns whether it still moves. */
export function floatTo(
  float: Floating,
  goal: Spot,
  seconds: number,
  spring: { stiff: number; calm: number },
): boolean {
  const x = swing(float.x, goal.x, seconds, spring);
  const y = swing(float.y, goal.y, seconds, spring);
  return x || y;
}

/** A card leans into the direction you pull it, like paper held at its top. In degrees. */
export const leanOf = (speed: number) => Math.max(-5, Math.min(5, speed * 0.0042));

/** How far a cord hangs down. A tight one hardly does. */
export function sagOf(from: Spot, to: Spot): number {
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  return Math.max(3, 20 - far * 0.04);
}

export interface Curve {
  from: Spot;
  one: Spot;
  two: Spot;
  to: Spot;
}

/** It leaves and arrives level, and its belly goes where the swing takes it. */
export function curveOf(from: Spot, to: Spot, belly: Spot): Curve {
  const bend = Math.max(36, Math.min(160, Math.abs(to.x - from.x) * 0.5));
  return {
    from,
    one: { x: from.x + bend + belly.x, y: from.y + belly.y },
    // The plug holds its end straight, so most of the swing is further back.
    two: { x: to.x - bend + belly.x, y: to.y + belly.y * 0.5 },
    to,
  };
}
const round = (value: number) => Math.round(value * 10) / 10;
export const pathOf = ({ from, one, two, to }: Curve) =>
  `M${round(from.x)} ${round(from.y)}C${round(one.x)} ${round(one.y)} ${round(two.x)} ${round(two.y)} ${round(to.x)} ${round(to.y)}`;

/** A spot on the curve, from 0 at its start to 1 at its end. */
export function along({ from, one, two, to }: Curve, part: number): Spot {
  const rest = 1 - part;
  const mix = (a: number, b: number, c: number, d: number) =>
    rest ** 3 * a + 3 * rest * rest * part * b + 3 * rest * part * part * c + part ** 3 * d;
  return {
    x: mix(from.x, one.x, two.x, to.x),
    y: mix(from.y, one.y, two.y, to.y),
  };
}
