/** Pixels. */
export const CELL = 60;
export const SIDE = 28;
export const HEIGHT = 64;
/** How far a tab's icon rises into the bead. */
export const RISE = 32;
const RADIUS = 20;
const DIP = 36;
const DEPTH = 31;

export const widthOf = (count: number) => SIDE * 2 + CELL * count;
export const centerOf = (index: number) => SIDE + CELL * (index + 0.5);

/** The tab closest to a place on the bar. */
export function tabAt(x: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.round((x - SIDE) / CELL - 0.5)));
}

/** 1 when the bead is on this tab, 0 when it is a tab away. */
export function nearness(x: number, index: number): number {
  return Math.max(0, 1 - Math.abs(x - centerOf(index)) / (CELL * 0.6));
}

const round = (value: number) => Math.round(value * 100) / 100;

/** The outline of the bar with a dip at `x`. Its lowest point stays behind by `lean`. */
export function barPath(width: number, x: number, lean: number): string {
  const [left, right, low] = [x - DIP, x + DIP, x + lean].map(round);
  const [leftIn, rightIn, lowLeft, lowRight] = [
    x - DIP / 2,
    x + DIP / 2,
    x + lean - 24,
    x + lean + 24,
  ].map(round);
  return [
    `M${RADIUS} 0L${left} 0`,
    `C${leftIn} 0 ${lowLeft} ${DEPTH} ${low} ${DEPTH}`,
    `C${lowRight} ${DEPTH} ${rightIn} 0 ${right} 0`,
    `L${width - RADIUS} 0Q${width} 0 ${width} ${RADIUS}`,
    `L${width} ${HEIGHT - RADIUS}Q${width} ${HEIGHT} ${width - RADIUS} ${HEIGHT}`,
    `L${RADIUS} ${HEIGHT}Q0 ${HEIGHT} 0 ${HEIGHT - RADIUS}`,
    `L0 ${RADIUS}Q0 0 ${RADIUS} 0Z`,
  ].join('');
}
