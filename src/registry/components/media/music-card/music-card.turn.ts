/** Degrees in a second while it plays. */
export const SPEED = 110;
/** Seconds of music in one full turn by hand. */
const TURN = 12;

/** The angle of a point around a middle, in degrees. */
export const angleOf = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI;

/** The short way from one angle to another, so crossing the back never jumps. */
export function turnBetween(from: number, to: number): number {
  const turn = (to - from) % 360;
  if (turn > 180) return turn - 360;
  return turn < -180 ? turn + 360 : turn;
}

export const clampTime = (time: number, duration: number) => Math.min(duration, Math.max(0, time));

export const timeAfterTurn = (start: number, turned: number, duration: number) =>
  clampTime(start + (turned / 360) * TURN, duration);

/** The record gets to its speed bit by bit, like a real one. */
export const nextSpeed = (speed: number, wanted: number, seconds: number) =>
  wanted + (speed - wanted) * Math.exp(-seconds * 3.2);

export function formatTime(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
