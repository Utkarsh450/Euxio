import { rgbaOf } from '@/registry/core/canvas';
import { layOver, type Color } from '@/registry/core/color';
import type { Reading } from './type-lens.logic';

function read(color: string) {
  const [red, green, blue, alpha] = rgbaOf(color);
  return { color: [red * 255, green * 255, blue * 255] as Color, alpha };
}

/** Everything behind a text, mixed into one color. */
function groundOf(element: HTMLElement): Color | null {
  const layers: { color: Color; alpha: number }[] = [];
  for (let at: HTMLElement | null = element; at; at = at.parentElement) {
    const { backgroundImage, backgroundColor } = getComputedStyle(at);
    if (backgroundImage !== '' && backgroundImage !== 'none') return null;
    const layer = read(backgroundColor || 'transparent');
    if (layer.alpha > 0) layers.push(layer);
    if (layer.alpha === 1) break;
  }
  // Below everything a browser paints white.
  return layers.reduceRight<Color>(
    (below, { color, alpha }) => layOver(color, alpha, below),
    [255, 255, 255],
  );
}

/** Asks the browser how it shows a text. */
export function readType(element: HTMLElement): Reading {
  const style = getComputedStyle(element);
  const text = read(style.color);
  const ground = groundOf(element);
  const line = Number.parseFloat(style.lineHeight);
  return {
    family: style.fontFamily,
    size: Number.parseFloat(style.fontSize) || 16,
    line: Number.isNaN(line) ? null : line,
    weight: Number.parseInt(style.fontWeight, 10) || 400,
    spacing: Number.parseFloat(style.letterSpacing) || 0,
    color: ground ? layOver(text.color, text.alpha, ground) : text.color,
    ground,
  };
}
