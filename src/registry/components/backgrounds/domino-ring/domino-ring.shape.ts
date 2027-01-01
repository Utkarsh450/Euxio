/** A place on the floor. `x` goes right and `z` comes toward you, both from the middle. */
export interface Place {
  x: number;
  z: number;
  /** The direction of the ring here, one long. */
  alongX: number;
  alongZ: number;
}

/** You look down on the floor at this angle. */
const PITCH = 0.76;
export const FLAT = Math.sin(PITCH);
export const TALL = Math.cos(PITCH);

const FINE = 1440;

/** Places with the same distance between them, on an oval with soft bends. */
export function ringOf(
  { width, height }: { width: number; height: number },
  count: number,
  waves: number,
): Place[] {
  const bend = waves > 0 ? 0.075 : 0;
  const reachX = (width * 0.43) / (1 + bend);
  const reachZ = (height * 0.36) / (1 + bend) / FLAT;
  const spots = Array.from({ length: FINE + 1 }, (_, step) => {
    const turn = (step / FINE) * Math.PI * 2;
    const far = 1 + bend * Math.cos(turn * waves + 0.6);
    return { x: Math.cos(turn) * reachX * far, z: Math.sin(turn) * reachZ * far };
  });
  const lengths = [0];
  for (let step = 1; step <= FINE; step += 1) {
    const [from, to] = [spots[step - 1]!, spots[step]!];
    lengths.push(lengths[step - 1]! + Math.hypot(to.x - from.x, to.z - from.z));
  }
  const whole = lengths[FINE]!;
  let step = 0;
  return Array.from({ length: count }, (_, at) => {
    const goal = (at / count) * whole;
    while (step < FINE - 1 && lengths[step + 1]! < goal) step += 1;
    const [from, to] = [spots[step]!, spots[step + 1]!];
    const long = lengths[step + 1]! - lengths[step]! || 1;
    const part = (goal - lengths[step]!) / long;
    return {
      x: from.x + (to.x - from.x) * part,
      z: from.z + (to.z - from.z) * part,
      alongX: (to.x - from.x) / long,
      alongZ: (to.z - from.z) / long,
    };
  });
}
