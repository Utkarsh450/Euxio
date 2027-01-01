export interface Grains {
  count: number;
  /** Where each grain belongs. x and y take turns, in every list. */
  home: Float32Array;
  place: Float32Array;
  speed: Float32Array;
}

export interface Push {
  x: number;
  y: number;
  reach: number;
  /** Held down, the pointer pulls the sand in instead. */
  pull: boolean;
}

const PULL = 90;
const DRAG = 13;
const FORCE = 9000;
/** How much further the pull reaches than the push, and how strong it is. */
const GATHER = 3.2;
const GRIP = 16000;
const BLAST = 1500;
/** Small steps of the same length, so a slow device moves the sand the same way. */
const STEP = 1 / 120;

/** Finds the places covered by the text. `size` is the side of one grain. */
export function findHomes(pixels: Uint8ClampedArray, width: number, height: number, most: number) {
  let covered = 0;
  for (let at = 3; at < pixels.length; at += 4) if ((pixels[at] ?? 0) > 127) covered += 1;
  const size = Math.max(1, Math.ceil(Math.sqrt(covered / Math.max(1, most))));
  const homes: number[] = [];
  const half = Math.floor(size / 2);
  for (let y = half; y < height; y += size) {
    for (let x = half; x < width; x += size) {
      if ((pixels[(y * width + x) * 4 + 3] ?? 0) > 127) homes.push(x - half, y - half);
    }
  }
  return { homes, size };
}

/** Mixes the pairs, so grains cross each other on the way to a new word. */
export function mixPairs(pairs: number[], random: () => number): Float32Array {
  const mixed = Float32Array.from(pairs);
  for (let last = mixed.length / 2 - 1; last > 0; last -= 1) {
    const other = Math.floor(random() * (last + 1));
    for (const part of [0, 1]) {
      const kept = mixed[last * 2 + part] ?? 0;
      mixed[last * 2 + part] = mixed[other * 2 + part] ?? 0;
      mixed[other * 2 + part] = kept;
    }
  }
  return mixed;
}

/** Grains for a new text. They start where the old ones are, or where `start` says. */
export function pourGrains(
  home: Float32Array,
  old: Grains | null,
  start: (value: number, index: number) => number,
): Grains {
  const place = new Float32Array(home.length);
  const speed = new Float32Array(home.length);
  for (let at = 0; at < home.length; at += 1) {
    if (old && old.count > 0) {
      place[at] = old.place[at % (old.count * 2)] ?? 0;
      speed[at] = old.speed[at % (old.count * 2)] ?? 0;
    } else place[at] = start(home[at] ?? 0, at);
  }
  return { count: home.length / 2, home, place, speed };
}

/** Throws the grains around a place outward. */
export function burst({ count, place, speed }: Grains, from: Push, random: () => number) {
  const reach = from.reach * GATHER;
  for (let at = 0; at < count * 2; at += 2) {
    const awayX = (place[at] ?? 0) - from.x;
    const awayY = (place[at + 1] ?? 0) - from.y;
    const far = Math.hypot(awayX, awayY) || 1;
    if (far > reach) continue;
    const kick = ((1 - far / reach) * (0.4 + random()) * BLAST * from.reach) / 90 / far;
    speed[at] = (speed[at] ?? 0) + awayX * kick;
    speed[at + 1] = (speed[at + 1] ?? 0) + awayY * kick;
  }
}

/** Moves every grain. Returns whether any of them is still on its way. */
export function moveGrains(grains: Grains, seconds: number, push: Push | null): boolean {
  const { count, home, place, speed } = grains;
  const steps = Math.max(1, Math.round(seconds / STEP));
  const time = Math.min(STEP, seconds / steps);
  let moving = false;
  for (let grain = 0; grain < count; grain += 1) {
    const at = grain * 2;
    const homeX = home[at] ?? 0;
    const homeY = home[at + 1] ?? 0;
    let x = place[at] ?? 0;
    let y = place[at + 1] ?? 0;
    let speedX = speed[at] ?? 0;
    let speedY = speed[at + 1] ?? 0;
    for (let step = 0; step < steps; step += 1) {
      let forceX = (homeX - x) * PULL - speedX * DRAG;
      let forceY = (homeY - y) * PULL - speedY * DRAG;
      if (push) {
        const awayX = x - push.x;
        const awayY = y - push.y;
        const far = Math.hypot(awayX, awayY) || 1;
        if (push.pull) {
          if (far < push.reach * GATHER) {
            // Straight in, and a little sideways, so the sand circles around the pointer.
            const strength = ((1 - far / (push.reach * GATHER)) * GRIP * push.reach) / 90 / far;
            forceX -= awayX * strength - awayY * strength * 0.7;
            forceY -= awayY * strength + awayX * strength * 0.7;
          }
        } else if (far < push.reach) {
          const strength = ((1 - far / push.reach) * FORCE * push.reach) / 90 / far;
          forceX += awayX * strength;
          forceY += awayY * strength;
        }
      }
      speedX += forceX * time;
      speedY += forceY * time;
      x += speedX * time;
      y += speedY * time;
    }
    place[at] = x;
    place[at + 1] = y;
    speed[at] = speedX;
    speed[at + 1] = speedY;
    if (!moving) {
      moving =
        Math.abs(speedX) + Math.abs(speedY) > 2 || Math.abs(homeX - x) + Math.abs(homeY - y) > 0.4;
    }
  }
  if (!moving) {
    // Less than half a pixel away. Exactly at home, the words are as sharp as they can be.
    place.set(home);
    speed.fill(0);
  }
  return moving;
}
