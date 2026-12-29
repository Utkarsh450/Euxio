/** Pixels around the divider that count as grabbing it. */
export const GRAB = 28;

export const clampPosition = (position: number) => Math.min(100, Math.max(0, position));

/** Turns a pointer place into a divider position, from 0 to 100. */
export function positionAt(x: number, left: number, width: number): number {
  return width > 0 ? clampPosition(((x - left) / width) * 100) : 50;
}
