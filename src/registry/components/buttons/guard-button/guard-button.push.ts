/** How wide he is, and his distance from the side, in pixels. */
export const GUARD = { radius: 20, side: 7 };

export interface Push {
  /** Where the red ends: 0 at the left, 1 at the right side. */
  at: number;
  speed: number;
  /** Seconds since he was last pushed. */
  rests: number;
}
export const atRest = (): Push => ({ at: 0, speed: 0, rests: 9 });

/** One step of the fight. Returns whether the red has won. */
export function pushOn(push: Push, seconds: number, isPushed: boolean, holdFor: number): boolean {
  if (isPushed) {
    push.rests = 0;
    // He gives way in jerks, and holds on hardest at the very end.
    const jerk = 1 + 0.55 * Math.sin(push.at * 30);
    const pace = (1000 / holdFor) * jerk * (push.at > 0.8 ? 0.72 : 1.16);
    push.speed += (pace - push.speed) * Math.min(1, seconds * 14);
    push.at = Math.min(1, push.at + push.speed * seconds);
    return push.at >= 1;
  }
  push.rests += seconds;
  // Let go, he throws it all back.
  const steps = Math.max(1, Math.ceil(seconds * 120));
  for (let i = 0; i < steps; i += 1) {
    push.speed += (-push.at * 120 - push.speed * 17) * (seconds / steps);
    push.at += push.speed * (seconds / steps);
  }
  if (push.at < 0) Object.assign(push, { at: 0, speed: 0 });
  return false;
}

/** How high a letter must jump so that he can pass below it. */
export function jumpOf(letter: number, guard: number): number {
  const away = Math.abs(letter - guard) / (GUARD.radius * 1.75);
  return away >= 1 ? 0 : (0.5 + 0.5 * Math.cos(away * Math.PI)) ** 0.8;
}
/** How much room is left for him between the red and the wall: 1 is enough. */
export const roomOf = (edge: number, width: number) =>
  Math.max(0, Math.min(1, (width - GUARD.side - edge) / (GUARD.radius * 2)));
