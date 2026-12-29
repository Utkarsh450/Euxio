import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { fieldAt, layNeedles, swing, type Magnet, type Needle } from './magnet-field.motion';

export interface MagnetSettings {
  north: string;
  south: string;
  gap: number;
  speed: number;
}

/** Needles of the same shade are painted at once. */
const SHADES = 7;
/** Pixels a second at which turned poles reach the needles. */
const NEWS = 900;

export function createMagnetField({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<MagnetSettings>) {
  let settings = first;
  let needles: Needle[] = [];
  let hand: Spot | null = null;
  let press = 0;
  let pressed = false;
  let time = 0;
  /** The poles before the last click, and how far the news of it has come. */
  let flip = 0;
  let news = Infinity;
  const magnet: Magnet = { x: 0, y: 0, angle: -0.5 };

  function lay(width: number, height: number) {
    if (magnet.x === 0) Object.assign(magnet, homeOf(width, height));
    needles = layNeedles(width, height, settings.gap);
    for (const needle of needles) needle.angle = fieldAt(magnet, needle.x, needle.y).angle + flip;
  }

  /** Where the magnet wanders when nobody leads it. */
  const homeOf = (width: number, height: number) => ({
    x: width * (0.5 + 0.3 * Math.sin(time * 0.31)),
    y: height * (0.5 + 0.26 * Math.sin(time * 0.47 + 0.6)),
  });

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && lay(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      if (!still) time += seconds * settings.speed;
      magnet.angle += seconds * settings.speed * 0.45;
      const goal = hand ?? homeOf(size.width, size.height);
      const follow = 1 - Math.exp(-seconds * (hand ? 12 : 1.6));
      magnet.x += (goal.x - magnet.x) * follow;
      magnet.y += (goal.y - magnet.y) * follow;
      press += ((pressed ? 1 : 0) - press) * (1 - Math.exp(-seconds * 8));
      if (Math.abs((pressed ? 1 : 0) - press) < 0.004) press = pressed ? 1 : 0;
      news += seconds * NEWS;
      let moving =
        settings.speed > 0 ||
        press !== (pressed ? 1 : 0) ||
        Math.hypot(goal.x - magnet.x, goal.y - magnet.y) > 0.1 ||
        news < size.width + size.height;

      const paths = Array.from({ length: SHADES * 2 }, () => new Path2D());
      for (const needle of needles) {
        const { angle, strength, pole } = fieldAt(magnet, needle.x, needle.y);
        const far = Math.hypot(needle.x - magnet.x, needle.y - magnet.y);
        const turned = flip + (far > news ? Math.PI : 0);
        if (still) needle.angle = angle + turned;
        else if (swing(needle, angle + turned, seconds, strength)) moving = true;
        // Holding draws the needles in. The near ones come the closest.
        const drawn = press * 0.55 * Math.exp(-((far / 190) ** 2));
        const x = needle.x + (magnet.x - needle.x) * drawn;
        const y = needle.y + (magnet.y - needle.y) * drawn;
        const half = settings.gap * (0.2 + 0.36 * strength);
        const [alongX, alongY] = [Math.cos(needle.angle) * half, Math.sin(needle.angle) * half];
        const shade = Math.min(SHADES - 1, Math.floor(strength * SHADES * 1.15));
        const isNorth = pole * (turned % (Math.PI * 2) === 0 ? 1 : -1) > 0;
        const path = paths[shade + (isNorth ? 0 : SHADES)];
        path?.moveTo(x - alongX, y - alongY);
        path?.lineTo(x + alongX, y + alongY);
      }

      pen.clearRect(0, 0, size.width, size.height);
      pen.lineCap = 'round';
      const colors = [settings.north, settings.south].map(rgbOf);
      const base = rgbOf(ink());
      for (const [at, path] of paths.entries()) {
        const part = (at % SHADES) / (SHADES - 1);
        const color = colors[at < SHADES ? 0 : 1] ?? base;
        const mixed = color.map((value, channel) => {
          const plain = base[channel] ?? 0;
          return Math.round((plain + (value - plain) * Math.min(1, 0.35 + part * 1.4)) * 255);
        });
        pen.strokeStyle = `rgb(${mixed.join(' ')})`;
        pen.globalAlpha = 0.2 + 0.8 * Math.min(1, part * 1.3);
        pen.lineWidth = (0.055 + 0.085 * part) * settings.gap;
        pen.stroke(path);
      }
      pen.globalAlpha = 1;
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
        hand = stage.placeOf(event);
        pressed = true;
        flip = (flip + Math.PI) % (Math.PI * 2);
        news = 0;
        playSound('drop');
        stage.wake();
      },
      { signal, passive: true },
    );
    const release = () => {
      if (!pressed) return;
      pressed = false;
      stage.wake();
    };
    const leave = () => {
      hand = null;
      stage.wake();
    };
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(next: MagnetSettings) {
      const same = next.gap === settings.gap;
      settings = next;
      if (!same && stage.size.width > 0) lay(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
