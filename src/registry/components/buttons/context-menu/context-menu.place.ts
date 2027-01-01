export interface Point {
  x: number;
  y: number;
}
interface Size {
  width: number;
  height: number;
}

const edge = 8;

const along = (start: number, size: number, room: number) => {
  const flipped = start + size > room - edge;
  const wanted = flipped ? start - size : start;
  return { at: Math.max(edge, Math.min(wanted, room - edge - size)), flipped };
};

/** Opens down and to the right. Without room there it opens to the other side of the pointer. */
export function placeMenu(point: Point, menu: Size, view: Size) {
  const x = along(point.x, menu.width, view.width);
  const y = along(point.y, menu.height, view.height);
  return {
    left: x.at,
    top: y.at,
    /** The corner at the pointer, where the menu grows from. */
    origin: `${y.flipped ? 'bottom' : 'top'} ${x.flipped ? 'right' : 'left'}`,
  };
}

/** Moves a submenu to the left or up when it would leave the screen. */
export function placeSubmenu(
  row: { left: number; right: number; top: number },
  menu: Size,
  view: Size,
) {
  const fitsRight = row.right + menu.width <= view.width - edge;
  const fitsLeft = row.left - menu.width >= edge;
  const side = fitsRight || !fitsLeft ? ('right' as const) : ('left' as const);
  return {
    side,
    /** On a phone neither side has room. There it covers a part of the menu instead. */
    slide: fitsRight || fitsLeft ? 0 : view.width - edge - (row.right + menu.width),
    /** Never up beyond the top edge. */
    shift: Math.min(0, Math.max(edge - row.top, view.height - edge - (row.top + menu.height))),
  };
}
