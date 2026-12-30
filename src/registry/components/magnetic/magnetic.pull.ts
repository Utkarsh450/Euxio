interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Pixels it moves at the most. */
const LONGEST = 22;

/** A wide button would reach its neighbor otherwise. */
const soft = (way: number) => LONGEST * Math.tanh(way / LONGEST);

/** How far something is pulled toward a pointer. It lets go smoothly at the end of its reach. */
export function pullTo(x: number, y: number, area: Area, reach: number, strength: number) {
  const apart = { x: x - area.left - area.width / 2, y: y - area.top - area.height / 2 };
  const outside = Math.hypot(
    Math.max(0, Math.abs(apart.x) - area.width / 2),
    Math.max(0, Math.abs(apart.y) - area.height / 2),
  );
  const near = Math.max(0, 1 - outside / Math.max(1, reach));
  const hold = near * near * (3 - 2 * near) * strength;
  return { x: soft(apart.x * hold), y: soft(apart.y * hold) };
}
