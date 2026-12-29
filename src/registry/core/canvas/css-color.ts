/** Red, green and blue, each from 0 to 1. */
export type Rgb = readonly [number, number, number];

/** The same, and how solid the color is. */
export type Rgba = readonly [...Rgb, alpha: number];

const known = new Map<string, Rgba>();
let pen: CanvasRenderingContext2D | null = null;

/** Reads any color CSS knows, such as `oklch(…)`, by painting one pixel with it. */
export function rgbaOf(color: string): Rgba {
  const found = known.get(color);
  if (found) return found;
  if (!pen) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    pen = canvas.getContext('2d', { willReadFrequently: true });
  }
  if (!pen) return [0.5, 0.5, 0.5, 1];
  pen.clearRect(0, 0, 1, 1);
  pen.fillStyle = '#808080';
  pen.fillStyle = color;
  pen.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = pen.getImageData(0, 0, 1, 1).data;
  const rgba: Rgba = [red / 255, green / 255, blue / 255, alpha / 255];
  known.set(color, rgba);
  return rgba;
}

export function rgbOf(color: string): Rgb {
  const [red, green, blue] = rgbaOf(color);
  return [red, green, blue];
}
