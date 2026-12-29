interface Point {
  x: number;
  y: number;
}
interface Area extends Point {
  width: number;
  height: number;
}

/** From the middle of the card to the pointer. 0 is up, 90 is right. */
export function angleTo(pointer: Point, area: Area): number {
  const x = pointer.x - (area.x + area.width / 2);
  const y = pointer.y - (area.y + area.height / 2);
  return (Math.atan2(y, x) * 180) / Math.PI + 90;
}

/** 1 on the card, fading to 0 at `reach` pixels from its edge. */
export function strengthAt(pointer: Point, area: Area, reach: number): number {
  const x = Math.max(area.x - pointer.x, 0, pointer.x - area.x - area.width);
  const y = Math.max(area.y - pointer.y, 0, pointer.y - area.y - area.height);
  const distance = Math.hypot(x, y);
  return distance === 0 ? 1 : Math.max(0, 1 - distance / Math.max(1, reach));
}

/** The same direction as `to`, on the shortest way round, so the light never spins back. */
export function shortWay(from: number, to: number): number {
  return from + ((((to - from) % 360) + 540) % 360) - 180;
}
