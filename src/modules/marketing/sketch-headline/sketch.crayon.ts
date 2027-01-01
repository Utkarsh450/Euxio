import type { Point } from './sketch.path';

/** The size of one crumb of wax, in pixels. */
const CRUMB = 1.5;

/** The same number for the same place, like the grain of real paper. */
function grain(x: number, y: number) {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** Wax catches on the paper: dense in the middle, broken up towards the edge. */
export function takesWax(column: number, row: number, distance: number) {
  const patch = grain(Math.floor(column / 3), Math.floor(row / 2));
  const paper = grain(column, row) * 0.65 + patch * 0.35;
  return paper > 0.13 + Math.max(0, distance - 0.45) ** 1.5 * 1.5;
}

/** Presses the crayon on the paper once. */
export function press(pen: CanvasRenderingContext2D, { x, y }: Point, radius: number) {
  const [left, right] = [Math.floor((x - radius) / CRUMB), Math.ceil((x + radius) / CRUMB)];
  const [top, bottom] = [Math.floor((y - radius) / CRUMB), Math.ceil((y + radius) / CRUMB)];
  for (let row = top; row <= bottom; row += 1) {
    for (let column = left; column <= right; column += 1) {
      const distance = Math.hypot(column * CRUMB - x, row * CRUMB - y) / radius;
      if (distance <= 1 && takesWax(column, row, distance))
        pen.fillRect(column * CRUMB, row * CRUMB, CRUMB, CRUMB);
    }
  }
}

/** Rubs a round spot clean. */
export function rub(pen: CanvasRenderingContext2D, { x, y }: Point, radius: number) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
}
