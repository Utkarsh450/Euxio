import type { RouteLeg, RoutePoint } from './route-card.types';

export type Turn = 'left' | 'right' | 'straight' | 'arrive';
export interface Place {
  at: RoutePoint;
  /** 0 is north, and it grows to the right. In radians. */
  heading: number;
}
/** Corners are not driven at a right angle, but in a bend of about this many meters. */
const BEND = 13;
const lengthOf = ([a, b]: RoutePoint, [c, d]: RoutePoint) => Math.hypot(c - a, d - b);
const headingOf = ([a, b]: RoutePoint, [c, d]: RoutePoint) => Math.atan2(c - a, d - b);
/** From -180 to 180 degrees, in radians. */
export const halfTurn = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function pointsOf(start: RoutePoint, legs: readonly RouteLeg[]): readonly RoutePoint[] {
  return [start, ...legs.map(({ to }) => to)];
}
export function wayLength(points: readonly RoutePoint[]): number {
  return points.reduce((sum, point, i) => sum + lengthOf(points[i - 1] ?? point, point), 0);
}

/** Where one is after so many meters, and where one looks. */
export function placeAt(points: readonly RoutePoint[], travelled: number): Place {
  let left = Math.max(0, travelled);
  for (let i = 1; i < points.length; i += 1) {
    const [from, to, after] = [points[i - 1], points[i], points[i + 1]];
    if (!from || !to) break;
    const length = lengthOf(from, to);
    const isLast = i === points.length - 1;
    if (left > length && !isLast) {
      left -= length;
      continue;
    }
    const part = length === 0 ? 1 : Math.min(1, left / length);
    const at = [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part] as const;
    const heading = headingOf(from, to);
    const before = points[i - 2];
    // The turn begins before the corner and ends behind it: half of it on each side.
    if (after && length - left < BEND) {
      const by = halfTurn(headingOf(to, after) - heading);
      return { at, heading: heading + by * 0.5 * (1 - (length - left) / BEND) ** 2 };
    }
    if (before && left < BEND) {
      const by = halfTurn(heading - headingOf(before, from));
      return { at, heading: heading - by * 0.5 * (1 - left / BEND) ** 2 };
    }
    return { at, heading };
  }
  return { at: points.at(-1) ?? [0, 0], heading: 0 };
}

export interface Step {
  turn: Turn;
  /** In meters. */
  distance: number;
  street: string;
}
/** What to do next, and what comes after it. */
export function stepsFrom(
  start: RoutePoint,
  legs: readonly RouteLeg[],
  travelled: number,
): readonly [next: Step, then: Step | null] {
  const points = pointsOf(start, legs);
  const steps: Step[] = [];
  let end = 0;
  for (const [i, leg] of legs.entries()) {
    const [from, to, after] = [points[i], points[i + 1], points[i + 2]];
    if (!from || !to) continue;
    end += lengthOf(from, to);
    const next = legs[i + 1];
    if (!next || !after) {
      steps.push({ turn: 'arrive', distance: Math.max(0, end - travelled), street: leg.street });
      continue;
    }
    if (end <= travelled) continue;
    const by = halfTurn(headingOf(to, after) - headingOf(from, to));
    const turn = Math.abs(by) < 0.35 ? 'straight' : by > 0 ? 'right' : 'left';
    steps.push({ turn, distance: end - travelled, street: next.street });
  }
  return [steps[0] ?? { turn: 'arrive', distance: 0, street: '' }, steps[1] ?? null];
}
/** As people say it: near in tens, far in hundreds. */
export function roundly(meters: number): number {
  const step = meters < 300 ? 10 : 50;
  return Math.round(meters / step) * step;
}
