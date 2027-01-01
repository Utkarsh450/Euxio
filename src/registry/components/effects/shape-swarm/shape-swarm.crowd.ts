import { luck } from './shape-swarm.shapes';

/** The pointer in the same space as the shape, seen from the front. */
export interface Finger {
  x: number;
  y: number;
  /** 0 when nobody is there, 1 when someone is. */
  near: number;
}

const STIFF = 26;
const CALM = 6.2;
const REACH = 0.34;

/** Grains on springs. A new goal at any moment only bends their way. */
export function createCrowd(count: number, first: Float32Array) {
  const at = first.slice();
  const speed = new Float32Array(count * 3);
  let goal = first;
  /** Seconds since the last change. Grains leave one after the other. */
  let since = 9;

  return {
    at,
    speed,
    aim(next: Float32Array) {
      goal = next;
      since = 0;
      for (let grain = 0; grain < count; grain += 1) {
        // A push to the side, so they fly in arcs instead of straight lines.
        const i = grain * 3;
        const turn = 1.4 + luck(grain, 8) * 1.4;
        speed[i] = (speed[i] ?? 0) - (at[i + 2] ?? 0) * turn + (luck(grain, 5) - 0.5) * 0.9;
        speed[i + 1] = (speed[i + 1] ?? 0) + (luck(grain, 6) - 0.5) * 1.3;
        speed[i + 2] = (speed[i + 2] ?? 0) + (at[i] ?? 0) * turn + (luck(grain, 7) - 0.5) * 0.9;
      }
    },
    burst(x: number, y: number) {
      for (let grain = 0; grain < count; grain += 1) {
        const i = grain * 3;
        const [dx, dy, dz] = [(at[i] ?? 0) - x, (at[i + 1] ?? 0) - y, at[i + 2] ?? 0];
        const far = Math.hypot(dx, dy, dz) + 0.05;
        const push = ((0.6 + luck(grain, 9)) * 8.5) / (0.35 + far * 1.6) / far;
        speed[i] = (speed[i] ?? 0) + dx * push;
        speed[i + 1] = (speed[i + 1] ?? 0) + dy * push;
        speed[i + 2] = (speed[i + 2] ?? 0) + (dz + (luck(grain, 3) - 0.5) * 0.5) * push;
      }
    },
    /** `sine` and `cosine` belong to the turn of the shape, because the finger does not turn with it. */
    step(seconds: number, finger: Finger, sine: number, cosine: number) {
      since += seconds;
      const slows = Math.exp(-CALM * seconds);
      for (let grain = 0; grain < count; grain += 1) {
        const i = grain * 3;
        const x = at[i] ?? 0;
        const y = at[i + 1] ?? 0;
        const z = at[i + 2] ?? 0;
        const pull = STIFF * Math.min(1, Math.max(0, since * 1.6 - luck(grain, 2) * 0.7));
        let ax = ((goal[i] ?? 0) - x) * pull;
        let ay = ((goal[i + 1] ?? 0) - y) * pull;
        let az = ((goal[i + 2] ?? 0) - z) * pull;
        if (finger.near > 0.01) {
          const dx = x * cosine + z * sine - finger.x;
          const dy = y - finger.y;
          const far = Math.hypot(dx, dy);
          if (far < REACH) {
            const push = ((1 - far / REACH) ** 2 * 42 * finger.near) / (far + 0.02);
            ax += dx * push * cosine;
            az += dx * push * sine;
            ay += dy * push;
          }
        }
        const sx = ((speed[i] ?? 0) + ax * seconds) * slows;
        const sy = ((speed[i + 1] ?? 0) + ay * seconds) * slows;
        const sz = ((speed[i + 2] ?? 0) + az * seconds) * slows;
        speed[i] = sx;
        speed[i + 1] = sy;
        speed[i + 2] = sz;
        at[i] = x + sx * seconds;
        at[i + 1] = y + sy * seconds;
        at[i + 2] = z + sz * seconds;
      }
    },
  };
}
