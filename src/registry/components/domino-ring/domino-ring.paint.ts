import type { Rgb } from '@/registry/core/canvas';
import { FLAT, TALL, type Place } from './domino-ring.shape';

export interface Block {
  wide: number;
  tall: number;
  thick: number;
}

const css = (color: Rgb, light: number) =>
  `rgb(${color
    .map((part) => Math.round((light < 1 ? part * light : part + (1 - part) * (light - 1)) * 255))
    .join(' ')})`;

/** The corners of each side, in the order that turns left when you look at it from outside. */
const sides = [
  { corners: [1, 3, 7, 5], light: 'front' },
  { corners: [2, 0, 4, 6], light: 'back' },
  { corners: [0, 1, 5, 4], light: 'left' },
  { corners: [3, 2, 6, 7], light: 'right' },
  { corners: [4, 5, 7, 6], light: 'top' },
] as const;

/** Paints one block that has tipped by `angle` over its lower edge. `x` and `y` are the middle of the picture. */
export function paintBlock(
  pen: CanvasRenderingContext2D,
  { x: middleX, y: middleY }: { x: number; y: number },
  { x, z, alongX, alongZ }: Place,
  { wide, tall, thick }: Block,
  angle: number,
  color: Rgb,
) {
  const way = angle < 0 ? -1 : 1;
  const edge = (way * thick) / 2;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  // Corner 1 is ahead (+1), corner 2 is at the other side (+2), and corner 4 is at the top (+4).
  const points = Array.from({ length: 8 }, (_, corner) => {
    const ahead = (corner & 1 ? thick / 2 : -thick / 2) - edge;
    const beside = corner & 2 ? wide / 2 : -wide / 2;
    const high = corner & 4 ? tall : 0;
    const along = edge + ahead * cos + high * sin;
    const up = high * cos - ahead * sin;
    const floorX = x + alongX * along - alongZ * beside;
    const floorZ = z + alongZ * along + alongX * beside;
    return { x: middleX + floorX, y: middleY + floorZ * FLAT - up * TALL };
  });
  for (const { corners, light } of sides) {
    const [a, b, c, d] = corners.map((corner) => points[corner]);
    if (!a || !b || !c || !d) continue;
    // A side that looks away from you is not painted.
    if ((b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) <= 0) continue;
    // Light falls from the upper left, a little toward you.
    const facing =
      light === 'top'
        ? 1.32 * cos + 0.75 * (1 - cos)
        : light === 'front' || light === 'back'
          ? 0.92 +
            (light === 'front' ? 1 : -1) * (-0.2 * alongX + 0.1 * alongZ) * cos -
            (light === 'front' ? 1 : -1) * 0.34 * sin
          : 0.78 + (light === 'left' ? 1 : -1) * (-0.12 * alongZ - 0.12 * alongX);
    pen.fillStyle = css(color, facing);
    pen.strokeStyle = pen.fillStyle;
    pen.beginPath();
    pen.moveTo(a.x, a.y);
    pen.lineTo(b.x, b.y);
    pen.lineTo(c.x, c.y);
    pen.lineTo(d.x, d.y);
    pen.closePath();
    pen.fill();
    // Closes the hairline between two sides, and rounds the corners a little.
    pen.stroke();
  }
}

/** The soft shadow on the floor. It gets longer while the block falls. */
export function paintShadow(
  pen: CanvasRenderingContext2D,
  { x: middleX, y: middleY }: { x: number; y: number },
  { x, z, alongX, alongZ }: Place,
  { wide, tall, thick }: Block,
  angle: number,
) {
  const reach = Math.sin(angle) * tall;
  const from = Math.min(-thick / 2, reach - thick);
  const to = Math.max(thick / 2, reach);
  const corner = (along: number, beside: number) =>
    [
      middleX + x + alongX * along - alongZ * beside + 5,
      middleY + (z + alongZ * along + alongX * beside) * FLAT + 4,
    ] as const;
  pen.beginPath();
  pen.moveTo(...corner(from, -wide / 2));
  pen.lineTo(...corner(to, -wide / 2));
  pen.lineTo(...corner(to, wide / 2));
  pen.lineTo(...corner(from, wide / 2));
  pen.closePath();
  pen.fill();
}
