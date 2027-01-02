export interface Spot {
  x: number;
  y: number;
}
export interface Face extends Spot {
  id: string;
  size: number;
}

/** Half a right angle would be far too kind, and a narrow beam no fun. In radians. */
const KIND = 0.3;
/** Slower than this it is not a throw. In pixels a second. */
export const SLOW = 420;

/** The face a throw is meant for, if there is one in that direction. */
export function aimOf(from: Spot, way: Spot, faces: readonly Face[]): Face | null {
  let best: Face | null = null;
  let least = KIND;
  const thrown = Math.atan2(way.y, way.x);
  for (const face of faces) {
    const to = Math.atan2(face.y - from.y, face.x - from.x);
    const off = Math.abs(Math.atan2(Math.sin(thrown - to), Math.cos(thrown - to)));
    if (off < least) [best, least] = [face, off];
  }
  return best;
}

/** A face under the coin: then it is fed by hand. */
export const fedOf = (at: Spot, faces: readonly Face[]): Face | null =>
  faces.find((face) => Math.hypot(face.x - at.x, face.y - at.y) < face.size * 0.72) ?? null;

/** Where a coin that misses hits the wall. */
export function missOf(from: Spot, way: Spot, width: number): Spot {
  const y = 70;
  const steps = way.y < 0 ? (y - from.y) / way.y : 0;
  return { x: Math.max(30, Math.min(width - 30, from.x + way.x * steps)), y };
}

/** Along its arc, from 0 to 1. Far away it is small. */
export function arcAt(from: Spot, to: Spot, part: number, high: number) {
  return {
    x: from.x + (to.x - from.x) * part,
    y: from.y + (to.y - from.y) * part - Math.sin(part * Math.PI) * high,
    deep: part,
  };
}

/** The next turn that ends with the front of the coin to you. */
export const frontAfter = (turn: number, way: number) =>
  (way >= 0 ? Math.ceil(turn / (Math.PI * 2)) : Math.floor(turn / (Math.PI * 2))) * Math.PI * 2;
