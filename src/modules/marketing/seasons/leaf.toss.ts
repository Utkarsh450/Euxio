/** Leaves thrown into the air at a point on the screen. */
export interface Toss {
  x: number;
  y: number;
  vx: number;
  vy: number;
  count: number;
}

/** Gives true when it took the leaves. */
type Sky = (toss: Toss) => boolean;
const skies = new Set<Sky>();

/** Every sky with falling leaves says here that it can take more. Call the result to leave. */
export function openSky(sky: Sky): () => void {
  skies.add(sky);
  return () => skies.delete(sky);
}

/** Only one sky takes them, because two can lie above each other. */
export function tossLeaves(toss: Toss) {
  for (const sky of skies) if (sky(toss)) return;
}
