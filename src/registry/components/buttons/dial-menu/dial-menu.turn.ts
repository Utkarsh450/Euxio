/** The same angle, but the one that is closest to `near`. So it never turns the long way around. */
export const closest = (angle: number, near: number) =>
  angle + Math.round((near - angle) / 360) * 360;
/** Which one is at the top when the wheel is turned that far. */
export const topOf = (turn: number, count: number) =>
  ((Math.round((-turn * count) / 360) % count) + count) % count;
/** How far to turn, so that this one comes to the top. */
export const turnTo = (index: number, count: number, now: number) =>
  closest((-index * 360) / count, now);
/** Where it comes to rest when it is let go at that speed, in degrees for each second. */
export function landOn(turn: number, speed: number, count: number): number {
  const step = 360 / count;
  return Math.round((turn + Math.max(-1400, Math.min(1400, speed)) * 0.28) / step) * step;
}
/** In a drawing 200 wide. 0 is the top. */
function spotAt(radius: number, angle: number): string {
  const turn = (angle * Math.PI) / 180;
  return `${(100 + Math.sin(turn) * radius).toFixed(2)} ${(100 - Math.cos(turn) * radius).toFixed(2)}`;
}
/** A piece of a ring around the top. */
export function slicePath(inner: number, outer: number, degrees: number): string {
  const half = degrees / 2;
  return `M${spotAt(outer, -half)}A${outer} ${outer} 0 0 1 ${spotAt(outer, half)}L${spotAt(inner, half)}A${inner} ${inner} 0 0 0 ${spotAt(inner, -half)}Z`;
}
