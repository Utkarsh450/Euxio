/* oxlint-disable unicorn/no-array-fill-with-reference-type -- it takes the fill of a canvas for the fill of an array */
import { rgbOf } from '@/registry/core/canvas';
import type { Rake, Spot, Stone } from './zen-garden.motion';

export interface Sand {
  base: string;
  shade: string;
  light: string;
}

export function sandOf(color: string): Sand {
  const parts = rgbOf(color);
  const tone = (change: (part: number) => number) =>
    `rgb(${parts.map((part) => Math.round(Math.max(0, Math.min(1, change(part))) * 255)).join(' ')})`;
  return {
    base: tone((part) => part),
    shade: tone((part) => part * 0.8),
    light: tone((part) => part + (1 - part) * 0.55),
  };
}

/** Cuts lines into the sand. Each has a side in the light and a side in the shade. */
export function groove(
  pen: CanvasRenderingContext2D,
  path: Path2D,
  sand: Sand,
  gap: number,
  fresh = true,
) {
  pen.lineJoin = 'round';
  if (fresh) {
    pen.lineCap = 'butt';
    pen.strokeStyle = sand.base;
    pen.lineWidth = gap + 1;
    pen.stroke(path);
  }
  pen.lineCap = 'round';
  const deep = Math.min(1.3, gap * 0.13);
  for (const [color, off] of [
    [sand.light, deep],
    [sand.shade, -deep * 0.4],
  ] as const) {
    pen.save();
    pen.translate(off, off);
    pen.strokeStyle = color;
    pen.lineWidth = gap * 0.26;
    pen.stroke(path);
    pen.restore();
  }
}

/** Fine grains, so the sand is not a flat color. */
export function grain(pen: CanvasRenderingContext2D, width: number, height: number, sand: Sand) {
  for (const color of [sand.shade, sand.light]) {
    pen.fillStyle = color;
    pen.globalAlpha = 0.5;
    pen.beginPath();
    for (let at = 0; at < (width * height) / 170; at += 1) {
      pen.rect(Math.random() * width, Math.random() * height, 0.9, 0.9);
    }
    pen.fill();
  }
  pen.globalAlpha = 1;
}

export function ringAround({ x, y, size }: Stone, ring: number, gap: number): Path2D {
  const path = new Path2D();
  path.arc(x, y, size + gap * (ring + 0.9), 0, Math.PI * 2);
  return path;
}

function outline({ size, edge }: Stone): Path2D {
  const path = new Path2D();
  const points = edge.map((part, at): Spot => {
    const turn = (at / edge.length) * Math.PI * 2;
    return { x: Math.cos(turn) * size * part, y: Math.sin(turn) * size * part * 0.86 };
  });
  for (const [at, point] of points.entries()) {
    const next = points[(at + 1) % points.length] ?? point;
    const middle = { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 };
    if (at === 0) {
      const last = points.at(-1) ?? point;
      path.moveTo((last.x + point.x) / 2, (last.y + point.y) / 2);
    }
    path.quadraticCurveTo(point.x, point.y, middle.x, middle.y);
  }
  path.closePath();
  return path;
}

/** `lift` is 1 while the stone is still above the ground, and 0 once it lies. */
export function paintStone(pen: CanvasRenderingContext2D, stone: Stone, lift: number) {
  const { x, y, size, angle } = stone;
  const shape = outline(stone);
  pen.save();
  pen.translate(x + size * (0.14 + lift * 0.4), y + size * (0.2 + lift * 0.6));
  pen.rotate(angle);
  pen.globalAlpha = (1 - lift * 0.7) * 0.32;
  pen.fillStyle = '#2b1f12';
  pen.fill(shape);
  pen.restore();

  pen.save();
  pen.translate(x, y - size * lift * 0.5);
  pen.scale(1 + lift * 0.25, 1 + lift * 0.25);
  pen.globalAlpha = 1 - lift;
  // The light comes from the top left, however the stone is turned.
  const light = pen.createRadialGradient(-size * 0.4, -size * 0.5, size * 0.1, 0, 0, size * 1.25);
  light.addColorStop(0, '#a3a7ab');
  light.addColorStop(0.45, '#6b7075');
  light.addColorStop(1, '#33373b');
  const turned = new Path2D();
  turned.addPath(shape, new DOMMatrix().rotate((angle * 180) / Math.PI));
  pen.fillStyle = light;
  pen.fill(turned);
  pen.restore();
}

export function paintRake(pen: CanvasRenderingContext2D, rake: Rake, teeth: number, gap: number) {
  const wide = (teeth - 1) * gap + gap * 0.9;
  pen.save();
  pen.translate(rake.x, rake.y);
  pen.rotate(rake.angle);
  pen.shadowColor = 'rgb(40 25 10 / 0.35)';
  pen.shadowBlur = 7;
  pen.shadowOffsetY = 4;
  pen.fillStyle = '#a86f3d';
  pen.beginPath();
  pen.roundRect(2, -2.5, 74, 5, 2.5);
  pen.fill();
  pen.fillStyle = '#8a572c';
  pen.beginPath();
  pen.roundRect(-4, -wide / 2, 8, wide, 3);
  pen.fill();
  pen.restore();
}
