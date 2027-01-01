export interface Point {
  x: number;
  y: number;
}

/** A word on the page, measured from the corner of the stage. */
export interface Box extends Point {
  width: number;
  height: number;
}

/** Points two pixels apart along the line, so the pen moves at an even speed. */
export function resample(points: readonly Point[], gap = 2): Point[] {
  const result = points.slice(0, 1);
  let left = gap;
  points.slice(1).forEach((to, at) => {
    const from = points[at] ?? to;
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    let done = left;
    for (; done <= length; done += gap) {
      const part = done / length;
      result.push({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part });
    }
    left = done - length;
  });
  return result;
}

/** A smooth line through every point. */
function smooth(points: readonly Point[]): Point[] {
  return points.slice(1).flatMap((to, at) => {
    const from = points[at] ?? to;
    const before = points[at - 1] ?? from;
    const after = points[at + 2] ?? to;
    return Array.from({ length: 16 }, (_, step) => {
      const t = (step + 1) / 16;
      const mix = (a: number, b: number, c: number, d: number) =>
        b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      return {
        x: mix(before.x, from.x, to.x, after.x),
        y: mix(before.y, from.y, to.y, after.y),
      };
    });
  });
}

/** A loose ring around a word. The end runs past the start, as it does by hand. */
export function ring({ x, y, width, height }: Box): Point[] {
  const turns = Array.from({ length: 73 }, (_, step) => step / 72);
  return resample(
    turns.map((part) => {
      const angle = -2.3 + part * (Math.PI * 2 + 0.45);
      const drift = 1 + part * 0.05;
      return {
        x: x + width / 2 + Math.cos(angle) * (width / 2 + height * 0.24) * drift,
        y: y + height / 2 + Math.sin(angle) * height * 0.54 * drift,
      };
    }),
  );
}

/** A bent arrow that comes from the top right and points at a word. */
export function arrow({ x, y, width, height }: Box, stageWidth: number): Point[] {
  const tip = { x: x + width * 0.6, y: y + height * 0.02 };
  // On a phone there is still room for the mascot beside the start of the arrow.
  const reach = Math.min(stageWidth - height * 1.6 - tip.x, height * 3.1);
  const rise = Math.min(tip.y - 14, height * 2.7);
  const place = (across: number, up: number) => ({
    x: tip.x + reach * across,
    y: tip.y - rise * up,
  });
  const curve = [place(1, 1), place(0.74, 0.95), place(0.6, 0.78), place(0.63, 0.6)];
  return resample([
    place(1, 1),
    ...smooth([...curve, place(0.76, 0.4)]),
    place(0.14, 0.45),
    tip,
    { x: tip.x - height * 0.24, y: tip.y - height * 0.4 },
    tip,
    { x: tip.x + height * 0.46, y: tip.y - height * 0.16 },
  ]);
}

/** A quick wavy line under a word. */
export function squiggle({ x, y, width, height }: Box): Point[] {
  const place = (across: number, down: number) => ({
    x: x + width * across,
    y: y + height * (0.94 + down),
  });
  const shape = [
    place(0, 0),
    place(0.1, 0.12),
    place(0.3, 0.06),
    place(0.47, -0.04),
    place(0.45, 0.13),
    place(0.55, 0.13),
    place(0.7, 0),
    place(0.7, 0.12),
    place(1, -0.03),
  ];
  return resample([place(0, 0), ...smooth(shape)]);
}
