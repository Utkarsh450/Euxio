import { rgbOf } from '@/registry/core/canvas';
import { radiusOf, squeezeOf, type Jelly, type Spot } from './jellyfish.motion';

/** Specks of light from a click. */
export interface Speck extends Spot {
  speedX: number;
  speedY: number;
  /** Seconds left. */
  left: number;
  color: number;
}

const shade = (color: string, alpha: number, light = 0) =>
  `rgb(${rgbOf(color)
    .map((part) => Math.round((light < 0 ? part * (1 + light) : part + (1 - part) * light) * 255))
    .join(' ')} / ${alpha})`;

function thread(pen: CanvasRenderingContext2D, points: readonly Spot[]) {
  const [first, ...rest] = points;
  if (!first) return;
  pen.beginPath();
  pen.moveTo(first.x, first.y);
  for (const [at, point] of rest.entries()) {
    const next = rest[at + 1] ?? point;
    pen.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
  }
  pen.stroke();
}

/** Paints one. On a dark page it is light in the water, on a light page it is clear like glass. */
export function paintJelly(
  pen: CanvasRenderingContext2D,
  jelly: Jelly,
  color: string,
  size: number,
  night: boolean,
) {
  const radius = radiusOf(jelly, size);
  const squeeze = squeezeOf(jelly.pulse);
  const bright = 0.42 + jelly.near * 0.4 + jelly.glow * 0.3 + jelly.fright * 0.2 + squeeze * 0.1;
  const alpha = Math.min(1, bright);
  const deep = night ? 0.15 : -0.12;
  pen.save();
  pen.globalCompositeOperation = night ? 'lighter' : 'source-over';

  const last = jelly.threads[3]?.at(-1) ?? jelly;
  const fade = pen.createLinearGradient(jelly.x, jelly.y, last.x, last.y);
  fade.addColorStop(0, shade(color, 0.62 * alpha, deep));
  fade.addColorStop(1, shade(color, 0));
  pen.strokeStyle = fade;
  pen.lineCap = 'round';
  for (const [at, points] of jelly.threads.entries()) {
    // The ones in the middle are the thick arms, and shorter.
    const arm = at === 2 || at === 3 || at === 4;
    pen.lineWidth = arm ? radius * 0.15 : Math.max(0.7, radius * 0.045);
    thread(pen, arm ? points.slice(0, 7) : points);
  }

  pen.translate(jelly.x, jelly.y);
  pen.rotate(jelly.turn);
  const halo = radius * (2.6 + jelly.glow * 1.2);
  const glow = pen.createRadialGradient(0, -radius * 0.4, 0, 0, -radius * 0.4, halo);
  glow.addColorStop(0, shade(color, (night ? 0.34 : 0.26) * alpha));
  glow.addColorStop(1, shade(color, 0));
  pen.fillStyle = glow;
  pen.fillRect(-halo, -radius * 0.4 - halo, halo * 2, halo * 2);

  // Pulled together it is narrow and tall, open it is wide and flat.
  const wide = radius * (1.04 - squeeze * 0.3);
  const tall = radius * (0.98 + squeeze * 0.3);
  const lip = radius * (0.06 + squeeze * 0.16);
  pen.beginPath();
  pen.moveTo(-wide, lip);
  pen.bezierCurveTo(-wide * 1.12, -tall * 0.78, -wide * 0.62, -tall, 0, -tall);
  pen.bezierCurveTo(wide * 0.62, -tall, wide * 1.12, -tall * 0.78, wide, lip);
  const folds = 6;
  for (let fold = 0; fold < folds; fold += 1) {
    const from = wide - (fold / folds) * wide * 2;
    const to = wide - ((fold + 1) / folds) * wide * 2;
    pen.quadraticCurveTo((from + to) / 2, lip - radius * 0.17, to, lip);
  }
  pen.closePath();
  const bell = pen.createRadialGradient(
    0,
    -tall * 0.1,
    radius * 0.08,
    0,
    -tall * 0.28,
    radius * 1.12,
  );
  bell.addColorStop(0, shade(color, 0.2 * alpha, night ? 0.5 : 0.35));
  bell.addColorStop(0.62, shade(color, 0.38 * alpha, night ? 0.05 : 0.1));
  bell.addColorStop(1, shade(color, 0.92 * alpha, night ? 0.32 : -0.04));
  pen.fillStyle = bell;
  pen.fill();
  pen.strokeStyle = shade(color, 0.75 * alpha, night ? 0.55 : -0.14);
  pen.lineWidth = Math.max(0.7, radius * 0.035);
  pen.stroke();

  // Ribs, and the clover inside that every moon jelly has.
  pen.strokeStyle = shade(color, 0.3 * alpha, night ? 0.5 : -0.1);
  pen.lineWidth = Math.max(0.5, radius * 0.025);
  pen.beginPath();
  for (const side of [-0.66, -0.34, 0.34, 0.66]) {
    pen.moveTo(side * wide, lip - radius * 0.09);
    pen.quadraticCurveTo(side * wide * 1.02, -tall * 0.62, side * wide * 0.3, -tall * 0.94);
  }
  pen.stroke();
  pen.fillStyle = shade(color, 0.5 * alpha, night ? 0.62 : 0.55);
  pen.beginPath();
  for (const [x, y] of [
    [-0.27, -0.4],
    [0.27, -0.4],
    [0, -0.3],
    [0, -0.56],
  ] as const) {
    pen.moveTo(x * wide + radius * 0.17, y * tall);
    pen.ellipse(x * wide, y * tall, radius * 0.17, radius * 0.115, 0, 0, Math.PI * 2);
  }
  pen.fill();
  // The light of the surface on its top.
  pen.strokeStyle = `rgb(255 255 255 / ${(night ? 0.5 : 0.75) * alpha})`;
  pen.lineWidth = Math.max(0.8, radius * 0.06);
  pen.beginPath();
  pen.moveTo(-wide * 0.62, -tall * 0.6);
  pen.quadraticCurveTo(-wide * 0.42, -tall * 0.84, -wide * 0.12, -tall * 0.89);
  pen.stroke();
  pen.restore();
}

export function paintSpecks(
  pen: CanvasRenderingContext2D,
  specks: readonly Speck[],
  colorOf: (at: number) => string,
  night: boolean,
) {
  for (const { x, y, left, color } of specks) {
    const alpha = Math.min(1, left);
    pen.fillStyle = shade(colorOf(color), alpha * 0.25);
    pen.beginPath();
    pen.arc(x, y, 5, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = shade(colorOf(color), alpha, night ? 0.5 : 0);
    pen.beginPath();
    pen.arc(x, y, 1.5, 0, Math.PI * 2);
    pen.fill();
  }
}
