export const clamp = (value: number, count: number) =>
  Math.min(Math.max(0, count - 1), Math.max(0, value));

/** Past either end it follows the finger less and less, like a rubber band. */
export function resist(position: number, count: number): number {
  const inside = clamp(position, count);
  const past = position - inside;
  return inside + (Math.sign(past) * (1 - 1 / (Math.abs(past) * 0.9 + 1))) / 1.6;
}

/** Where it comes to rest after you let go. A quick flick passes more than one cover. */
export const restingPlace = (position: number, speed: number, count: number) =>
  Math.round(clamp(position + Math.max(-2.4, Math.min(2.4, speed * 0.22)), count));

/** How a cover stands, `offset` places away from the one in front. */
export function coverPlace(offset: number, turn: number) {
  const away = Math.abs(offset);
  const near = Math.min(1, away);
  const side = Math.sign(offset);
  return {
    // The first step is wide, so the front cover stands free. The others stay close together.
    x: side * (near * 62 + Math.max(0, away - 1) * 34),
    rotateY: -side * near * turn,
    z: -near * 130 - Math.max(0, away - 1) * 60,
    opacity: Math.max(0, Math.min(1, 3.4 - away)),
    dim: near * 0.35 + Math.min(0.3, Math.max(0, away - 1) * 0.15),
  };
}
