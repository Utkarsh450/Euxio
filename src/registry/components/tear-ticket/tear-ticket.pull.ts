/** Pulled this far, the last bit of paper gives way. In pixels. */
export const GIVES_WAY = 110;
const WIDEST = 13;
/** Pixels per second, and how far the paper must be open by then. */
const FLICK = 700;
const FLICK_FROM = 24;

/** How far a pull opens the ticket. Down counts in full, sideways a little, up not at all. */
export const pulled = (x: number, y: number) => Math.max(0, y + Math.abs(x) * 0.25);

/** Degrees between ticket and stub. Paper resists more the further it is open. */
export function openAngle(distance: number): number {
  const part = Math.min(1, Math.max(0, distance / GIVES_WAY));
  return WIDEST * (1 - (1 - part) ** 1.7);
}

/** A stub grabbed on the right hangs from its left corner, and the other way round. */
export const hingeOf = (x: number, width: number) => (x > width / 2 ? 'left' : 'right');

export const isFlick = (distance: number, speed: number) => distance > FLICK_FROM && speed > FLICK;
