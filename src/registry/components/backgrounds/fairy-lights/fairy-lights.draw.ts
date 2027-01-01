import { rgbOf } from '@/registry/core/canvas';
import type { Rope } from './fairy-lights.rope';

export interface Bulb {
  color: string;
  on: boolean;
  /** From 0 for dark to 1, follows `on`. More than 1 is a flash. */
  light: number;
}

const GLOW = 64;
const glows = new Map<string, HTMLCanvasElement>();

/** A soft round light, painted once for each color. */
function glowOf(color: string): HTMLCanvasElement {
  const found = glows.get(color);
  if (found) return found;
  const canvas = document.createElement('canvas');
  canvas.width = GLOW * 2;
  canvas.height = GLOW * 2;
  const pen = canvas.getContext('2d');
  if (pen) {
    const [red, green, blue] = rgbOf(color).map((part) => Math.round(part * 255));
    const light = pen.createRadialGradient(GLOW, GLOW, 0, GLOW, GLOW, GLOW);
    for (const [at, alpha] of [
      [0, 0.75],
      [0.18, 0.42],
      [0.45, 0.13],
      [1, 0],
    ] as const) {
      light.addColorStop(at, `rgb(${red} ${green} ${blue} / ${alpha})`);
    }
    pen.fillStyle = light;
    pen.fillRect(0, 0, GLOW * 2, GLOW * 2);
  }
  glows.set(color, canvas);
  return canvas;
}

function drawWire(pen: CanvasRenderingContext2D, { knots }: Rope, ink: string) {
  pen.strokeStyle = ink;
  pen.globalAlpha = 0.45;
  pen.lineWidth = 1.5;
  pen.beginPath();
  for (const [at, knot] of knots.entries()) {
    const next = knots[at + 1];
    if (at === 0) pen.moveTo(knot.x, knot.y);
    // Through the middles, so the string has no corners.
    else if (next)
      pen.quadraticCurveTo(knot.x, knot.y, (knot.x + next.x) / 2, (knot.y + next.y) / 2);
    else pen.lineTo(knot.x, knot.y);
  }
  pen.stroke();
}

export function drawLights(
  pen: CanvasRenderingContext2D,
  rope: Rope,
  bulbs: readonly Bulb[],
  ink: string,
) {
  drawWire(pen, rope, ink);
  for (const [at, { knot, end }] of rope.bulbs.entries()) {
    const from = rope.knots[knot];
    const bulb = bulbs[at];
    if (!from || !bulb) continue;
    const light = Math.max(0, bulb.light);
    const size = GLOW * (0.75 + 0.35 * light);
    pen.globalAlpha = Math.min(1, light);
    if (light > 0.01)
      pen.drawImage(glowOf(bulb.color), end.x - size, end.y - size, size * 2, size * 2);

    pen.save();
    pen.translate(from.x, from.y);
    pen.rotate(Math.atan2(from.x - end.x, end.y - from.y));
    pen.globalAlpha = 0.8;
    pen.fillStyle = ink;
    pen.beginPath();
    pen.roundRect(-3, -1, 6, 8, 2);
    pen.fill();
    pen.beginPath();
    pen.moveTo(-3, 7);
    pen.bezierCurveTo(-9, 13, -7.5, 24, 0, 26);
    pen.bezierCurveTo(7.5, 24, 9, 13, 3, 7);
    pen.closePath();
    // Dark glass first, then the light in it.
    pen.fillStyle = bulb.color;
    pen.globalAlpha = 0.35;
    pen.fill();
    pen.globalAlpha = Math.min(1, light);
    pen.fill();
    pen.globalAlpha = Math.min(1, 0.25 + light * 0.6);
    pen.fillStyle = '#fff';
    pen.beginPath();
    pen.ellipse(-2, 14, 1.8, 4, 0.2, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  pen.globalAlpha = 1;
}
