import type { InkPoint, Stroke } from './signature-pad.types';

/** Points use these units, so a signature keeps its shape at any size. */
export const PAD = { width: 320, height: 176 } as const;

const round = (value: number) => Math.round(value * 100) / 100;

/** Adds a place the pen has been, leaving out the tiny shakes of a hand or mouse. */
export function addInk(points: InkPoint[], raw: InkPoint) {
  const last = points.at(-1);
  if (!last) {
    points.push(raw);
    return;
  }
  const x = last.x + (raw.x - last.x) * 0.6;
  const y = last.y + (raw.y - last.y) * 0.6;
  if (Math.hypot(x - last.x, y - last.y) >= 0.8) points.push({ x, y, time: raw.time });
}

/** Slow is thick and fast is thin, changing gradually like real ink. */
export function lineWidths(points: Stroke, penSize: number): number[] {
  let width = penSize;
  return points.map((point, index) => {
    const last = points[index - 1];
    if (last) {
      const distance = Math.hypot(point.x - last.x, point.y - last.y);
      const speed = distance / Math.max(1, point.time - last.time);
      const wanted = penSize * Math.max(0.35, 1 - speed * 0.45);
      width += (wanted - width) * 0.3;
    }
    return width;
  });
}

/** A smooth line through one side of the stroke. */
function smooth(points: readonly { x: number; y: number }[]): string {
  return points
    .map((point, index) => {
      const next = points[index + 1];
      if (index === 0) return '';
      if (!next) return `L${round(point.x)} ${round(point.y)}`;
      const middle = { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 };
      return `Q${round(point.x)} ${round(point.y)} ${round(middle.x)} ${round(middle.y)}`;
    })
    .join('');
}

/** The outline of one stroke as an SVG path. A tap becomes a dot. */
export function strokePath(stroke: Stroke, penSize: number): string {
  const points = stroke.filter(
    ({ x, y }, index) => index === 0 || x !== stroke[index - 1]?.x || y !== stroke[index - 1]?.y,
  );
  const [first] = points;
  if (!first) return '';
  const last = points.at(-1) ?? first;
  if (points.length === 1) {
    const r = round(penSize * 0.6);
    return `M${round(first.x - r)} ${round(first.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  }
  const widths = lineWidths(points, penSize);
  const side = (direction: 1 | -1) =>
    points.map((point, index) => {
      const from = points[index - 1] ?? point;
      const to = points[index + 1] ?? point;
      const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      const offset = ((widths[index] ?? penSize) / 2) * direction;
      return {
        x: point.x - ((to.y - from.y) / length) * offset,
        y: point.y + ((to.x - from.x) / length) * offset,
      };
    });
  const there = side(1);
  const back = side(-1).toReversed();
  const start = there[0] ?? first;
  const turn = back[0] ?? last;
  const endRadius = round((widths.at(-1) ?? penSize) / 2);
  const startRadius = round((widths[0] ?? penSize) / 2);
  return [
    `M${round(start.x)} ${round(start.y)}`,
    smooth(there),
    `A${endRadius} ${endRadius} 0 0 0 ${round(turn.x)} ${round(turn.y)}`,
    smooth(back),
    `A${startRadius} ${startRadius} 0 0 0 ${round(start.x)} ${round(start.y)}Z`,
  ].join('');
}

/** The first part of the ink, from 0 to 1, in the order it was written. */
export function visibleInk(strokes: readonly Stroke[], amount: number): readonly Stroke[] {
  if (amount >= 1) return strokes;
  let left = Math.floor(strokes.flat().length * Math.max(0, amount));
  const visible: Stroke[] = [];
  for (const stroke of strokes) {
    if (left <= 0) break;
    visible.push(stroke.length <= left ? stroke : stroke.slice(0, left));
    left -= stroke.length;
  }
  return visible;
}

/** A picture of the drawing to save or upload. */
export function signatureToSvg(strokes: readonly Stroke[], color = '#000000', penSize = 4): string {
  const paths = strokes.map((stroke) => `<path d="${strokePath(stroke, penSize)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAD.width} ${PAD.height}" fill="${color}">${paths}</svg>`;
}

/** Changes a place on the screen into pad units. */
export function toPad(
  { x, y, time }: InkPoint,
  box: { left: number; top: number; width: number; height: number },
): InkPoint {
  if (!box.width || !box.height) return { x, y, time };
  return {
    x: ((x - box.left) / box.width) * PAD.width,
    y: ((y - box.top) / box.height) * PAD.height,
    time,
  };
}
