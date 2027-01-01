import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { growBlades, partedBy, ROWS, swingBlade, windAt, type Blade } from './meadow.motion';

export interface MeadowSettings {
  colors: readonly [string, string, string];
  height: number;
  wind: number;
}

/** Blades of one shade are painted at once. */
const SHADES = 4;
const GUST = 620;

function blend(from: string, to: string, part: number, light = 1): string {
  const [one, two] = [rgbOf(from), rgbOf(to)];
  const parts = one.map((value, at) => {
    const mixed = (value + ((two[at] ?? value) - value) * part) * light;
    return Math.round(Math.max(0, Math.min(1, mixed)) * 255);
  });
  return `rgb(${parts.join(' ')})`;
}

function paintFlower(
  pen: CanvasRenderingContext2D,
  { x, y }: Spot,
  size: number,
  turn: number,
  color: string,
  light: number,
) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  // Two petals behind, two in front, and a dark heart. Like a poppy from the side.
  pen.fillStyle = blend(color, '#000000', 0.22, light);
  pen.beginPath();
  pen.ellipse(-size * 0.34, -size * 0.34, size * 0.52, size * 0.6, -0.5, 0, Math.PI * 2);
  pen.ellipse(size * 0.34, -size * 0.34, size * 0.52, size * 0.6, 0.5, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = '#2a1a24';
  pen.beginPath();
  pen.ellipse(0, -size * 0.46, size * 0.24, size * 0.2, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = blend(color, '#ffffff', 0.1, light);
  pen.beginPath();
  pen.moveTo(0, size * 0.22);
  pen.bezierCurveTo(-size, size * 0.1, -size * 1.05, -size * 0.55, -size * 0.6, -size * 0.6);
  pen.quadraticCurveTo(0, -size * 0.1, size * 0.6, -size * 0.6);
  pen.bezierCurveTo(size * 1.05, -size * 0.55, size, size * 0.1, 0, size * 0.22);
  pen.fill();
  pen.restore();
}

export function createMeadow({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<MeadowSettings>) {
  let settings = first;
  let blades: Blade[] = [];
  let hand: Spot | null = null;
  let time = 0;
  let gusts: { x: number; age: number }[] = [];

  const stage = createCanvasStage(host, canvas, {
    resized: () => {
      if (stage)
        blades = growBlades(stage.size.width, stage.size.height * settings.height, Math.random);
    },
    paint(passed) {
      if (!stage) return false;
      // Without motion no time passes, so every repaint gives the same picture.
      const seconds = still ? 0 : passed;
      const { pen, size, ink } = stage;
      time += seconds * (0.4 + settings.wind * 0.6);
      let moving = settings.wind > 0;
      for (const gust of gusts) gust.age += seconds;
      gusts = gusts.filter(({ age }) => age * GUST < size.width + 300);
      if (gusts.length > 0) moving = true;

      const light = rgbOf(ink())[1] > 0.5 ? 0.62 : 1;
      const [back, front, bloom] = settings.colors;
      pen.clearRect(0, 0, size.width, size.height);
      const layers = Array.from({ length: ROWS * SHADES }, () => new Path2D());
      const flowers: (Spot & { row: number; size: number; turn: number })[] = [];

      for (const blade of blades) {
        const { x, long, wide, depth, lean } = blade;
        const root = size.height + 6;
        let push = windAt(x, time, depth) * settings.wind;
        if (hand) push += partedBy(blade, root, hand, 58);
        for (const gust of gusts) {
          // A front that runs outward on both sides and lays the grass down.
          const off = (Math.abs(x - gust.x) - gust.age * GUST) / 90;
          push +=
            Math.sign(x - gust.x || 1) * Math.exp(-off * off) * 0.85 * Math.exp(-gust.age * 0.9);
        }
        if (still) blade.bend = push;
        else if (swingBlade(blade, push, seconds)) moving = true;

        const turn = Math.max(-1.35, Math.min(1.35, lean + blade.bend));
        const [tipX, tipY] = [x + Math.sin(turn) * long, root - Math.cos(turn) * long];
        // It bends more toward the tip.
        const half = turn * 0.35;
        const [midX, midY] = [
          x + Math.sin(half) * long * 0.55,
          root - Math.cos(half) * long * 0.55,
        ];
        const row = Math.round(depth * (ROWS - 1));
        const path = layers[row * SHADES + Math.min(SHADES - 1, Math.floor(blade.shade * SHADES))];
        path?.moveTo(x - wide / 2, root);
        path?.quadraticCurveTo(midX - wide * 0.45, midY, tipX, tipY);
        path?.quadraticCurveTo(midX + wide * 0.45, midY, x + wide / 2, root);
        path?.closePath();
        if (blade.flower > 0) {
          flowers.push({ x: tipX, y: tipY, row, size: blade.flower, turn: turn * 0.8 });
        }
      }

      for (let row = 0; row < ROWS; row += 1) {
        const depth = row / (ROWS - 1);
        for (let shade = 0; shade < SHADES; shade += 1) {
          const path = layers[row * SHADES + shade];
          if (!path) continue;
          pen.fillStyle = blend(back, front, depth, light * (0.86 + shade * 0.09));
          pen.fill(path);
        }
        for (const flower of flowers) {
          if (flower.row !== row) continue;
          paintFlower(
            pen,
            flower,
            flower.size,
            flower.turn,
            bloom,
            light < 1 ? 0.86 : 0.9 + depth * 0.1,
          );
        }
      }
      return !still && moving;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        hand = stage.placeOf(event);
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        gusts = [...gusts, { x: stage.placeOf(event).x, age: 0 }].slice(-4);
        playSound('whoosh');
        stage.wake();
      },
      { signal, passive: true },
    );
    const leave = () => {
      hand = null;
      stage.wake();
    };
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(next: MeadowSettings) {
      const same = next.height === settings.height;
      settings = next;
      if (!same)
        blades = growBlades(stage.size.width, stage.size.height * next.height, Math.random);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
