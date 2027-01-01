export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Placement {
  x: number;
  y: number;
  side: 'above' | 'below';
  /** Middle of the arrow, counted from the left of the card. */
  arrow: number;
}

/** Between the element and the card. */
const GAP = 16;
/** Between the card and the edge. */
const EDGE = 8;
/** Keeps the arrow away from the round corners. */
const CORNER = 24;

const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(value, Math.max(low, high)));

/** The part of `area` you can see right now. */
export function overlap(area: Box, screen: Box): Box {
  const x = Math.max(area.x, screen.x);
  const y = Math.max(area.y, screen.y);
  const right = Math.min(area.x + area.width, screen.x + screen.width);
  const bottom = Math.min(area.y + area.height, screen.y + screen.height);
  return { x, y, width: Math.max(0, right - x), height: Math.max(0, bottom - y) };
}

/** Puts the card under the element, or above it when that has more room. It never leaves `area`. */
export function placeCard(target: Box, card: Pick<Box, 'width' | 'height'>, area: Box): Placement {
  const under = area.y + area.height - (target.y + target.height);
  const over = target.y - area.y;
  const fitsUnder = under >= card.height + GAP + EDGE;
  const side = fitsUnder || under >= over ? 'below' : 'above';
  const middle = target.x + target.width / 2;
  const x = clamp(middle - card.width / 2, area.x + EDGE, area.x + area.width - card.width - EDGE);
  const y = side === 'below' ? target.y + target.height + GAP : target.y - GAP - card.height;
  return {
    x,
    y: clamp(y, area.y + EDGE, area.y + area.height - card.height - EDGE),
    side,
    arrow: clamp(middle - x, CORNER, card.width - CORNER),
  };
}
