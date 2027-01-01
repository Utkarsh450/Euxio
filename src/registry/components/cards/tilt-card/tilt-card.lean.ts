interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** From 0 to 1 across the card. */
const part = (value: number, size: number) =>
  size === 0 ? 0.5 : Math.min(1, Math.max(0, value / size));

/** Degrees for a pointer over the card, and where it is in percent. The near side goes down. */
export function leanFor(pointer: { x: number; y: number }, area: Area, max: number) {
  const x = part(pointer.x - area.x, area.width);
  const y = part(pointer.y - area.y, area.height);
  return {
    rotateX: (0.5 - y) * 2 * max,
    rotateY: (x - 0.5) * 2 * max,
    lightX: x * 100,
    lightY: y * 100,
  };
}
