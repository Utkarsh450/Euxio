import type { Color } from '@/registry/core/color';
import { colorOf, middleOf, type Pixels, type Point } from './color-loupe.logic';

/** Large enough to look sharp, small enough to read at once. */
const WIDEST = 900;

/** Reads every pixel of a picture. It fails when the picture is missing or its site forbids it. */
export async function readPixels(src: string, ratio?: number): Promise<Pixels> {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = src;
  await image.decode();
  const part = middleOf(image.naturalWidth, image.naturalHeight, ratio);
  const scale = Math.min(1, WIDEST / part.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(part.width * scale));
  canvas.height = Math.max(1, Math.round(part.height * scale));
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen) throw new Error('No canvas');
  const { width, height } = canvas;
  pen.drawImage(image, part.x, part.y, part.width, part.height, 0, 0, width, height);
  return pen.getImageData(0, 0, width, height);
}

const css = (color: Color) => `rgb(${color.join(' ')})`;

/** Paints the pixels around `middle` as large squares, with a frame around the one in the middle. */
export function paintLoupe(
  canvas: HTMLCanvasElement | null,
  pixels: Pixels,
  middle: Point,
  across: number,
) {
  const pen = canvas?.getContext('2d');
  if (!canvas || !pen) return;
  const cell = canvas.width / across;
  const reach = (across - 1) / 2;
  pen.fillStyle = '#8a8a8e';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < across; row += 1) {
    for (let column = 0; column < across; column += 1) {
      const color = colorOf(pixels, { x: middle.x + column - reach, y: middle.y + row - reach });
      if (color) {
        pen.fillStyle = css(color);
        // A hair larger than a cell, so no gap shows between two of them.
        pen.fillRect(column * cell, row * cell, cell + 0.6, cell + 0.6);
      }
    }
  }
  const start = reach * cell;
  pen.lineWidth = 6;
  pen.strokeStyle = 'rgb(0 0 0 / 0.55)';
  pen.strokeRect(start, start, cell, cell);
  pen.lineWidth = 3;
  pen.strokeStyle = '#fff';
  pen.strokeRect(start, start, cell, cell);
}
