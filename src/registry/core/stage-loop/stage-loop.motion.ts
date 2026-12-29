export interface Swinging {
  at: number;
  speed: number;
}

/** Moves toward `goal` like something on a spring. Returns whether it is still on its way. */
export function swing(
  part: Swinging,
  goal: number,
  seconds: number,
  { stiff = 170, calm = 22 }: { stiff?: number; calm?: number } = {},
): boolean {
  // Small steps, because a long one would throw a stiff spring over its goal.
  const steps = Math.max(1, Math.ceil(seconds * 120));
  const step = seconds / steps;
  for (let done = 0; done < steps; done += 1) {
    part.speed += ((goal - part.at) * stiff - part.speed * calm) * step;
    part.at += part.speed * step;
  }
  if (Math.abs(goal - part.at) > 0.0008 || Math.abs(part.speed) > 0.004) return true;
  part.at = goal;
  part.speed = 0;
  return false;
}

/** Comes closer by the same share every second, whatever the frame rate. */
export const near = (now: number, goal: number, seconds: number, rate: number) =>
  now + (goal - now) * (1 - Math.exp(-seconds * rate));
