export type Vector = readonly [x: number, y: number, z: number];

/** First turned around its own axis, then tipped toward you. Column by column, as the shader reads it. */
export function turnOf(yaw: number, tip: number): readonly number[] {
  const [cy, sy, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tip), Math.sin(tip)];
  return [cy, sy * st, -sy * ct, 0, ct, st, sy, -cy * st, cy * ct];
}
/** From the eye back into the ball: the same turn the other way around. */
export function turnBack(turn: readonly number[], [x, y, z]: Vector): Vector {
  const row = (from: number) =>
    (turn[from] ?? 0) * x + (turn[from + 1] ?? 0) * y + (turn[from + 2] ?? 0) * z;
  return [row(0), row(3), row(6)];
}

/** Where a pointer touches the ball, seen from the front. Next to it, it only passes its edge. */
export function touchAt(x: number, y: number): Vector {
  const far = Math.hypot(x, y);
  return far < 1 ? [x, y, Math.sqrt(1 - far * far)] : [x, y, 0];
}
/** On or close to the ball, where a press means the ball. */
export const isOnBall = (x: number, y: number) => Math.hypot(x, y) < 1.12;
