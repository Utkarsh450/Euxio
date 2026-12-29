import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { halfOf, newLantern, rise, type Lantern } from './sky-lanterns.motion';

export interface LanternSettings {
  colors: readonly string[];
  count: number;
  size: number;
  speed: number;
}

const MOST_EXTRA = 24;

const shade = (color: string, alpha: number) =>
  `rgb(${rgbOf(color)
    .map((part) => Math.round(part * 255))
    .join(' ')} / ${alpha})`;

/** Paper tones of a color: near the flame it is almost white. */
function toneOf(color: string, light: number) {
  const parts = rgbOf(color).map((part) =>
    light < 1 ? part * light : part + (1 - part) * (light - 1),
  );
  return `rgb(${parts.map((part) => Math.round(part * 255)).join(' ')})`;
}

export function createSkyLanterns({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<LanternSettings>) {
  let settings = first;
  let lanterns: Lantern[] = [];
  let hand: Spot | null = null;
  let time = 0;
  let next = 0;

  const colorOf = (at: number) => settings.colors[at % settings.colors.length] ?? '#ff9a3c';

  function light(width: number, height: number) {
    const kept = lanterns.filter(({ extra }) => !extra).slice(0, settings.count);
    while (kept.length < settings.count) {
      next += 1;
      kept.push(newLantern({ width, height }, next, Math.random));
    }
    lanterns = kept;
  }

  function paintLantern(pen: CanvasRenderingContext2D, one: Lantern, night: boolean) {
    const half = halfOf(one, settings.size) * Math.min(1, 0.35 + one.age * 1.6);
    const color = colorOf(one.color);
    // The flame flickers a little, each in its own way.
    const flame = 0.9 + 0.1 * Math.sin(time * 9 + one.own * 7) * Math.sin(time * 5.3 + one.own);
    const clear = 0.5 + one.near * 0.5;
    pen.save();
    pen.translate(one.x, one.y);
    pen.rotate(one.tilt);

    pen.globalCompositeOperation = night ? 'lighter' : 'source-over';
    const far = half * (night ? 4.6 : 3.4);
    const glow = pen.createRadialGradient(0, half * 0.3, 0, 0, half * 0.3, far);
    glow.addColorStop(0, shade(color, (night ? 0.5 : 0.36) * flame * clear));
    glow.addColorStop(0.4, shade(color, (night ? 0.16 : 0.13) * flame * clear));
    glow.addColorStop(1, shade(color, 0));
    pen.fillStyle = glow;
    pen.fillRect(-far, -far, far * 2, far * 2.2);
    pen.globalCompositeOperation = 'source-over';

    pen.globalAlpha = clear;
    const top = -half * 1.35;
    const bottom = half * 1.25;
    pen.beginPath();
    pen.moveTo(-half * 0.62, bottom);
    pen.bezierCurveTo(-half * 0.95, half * 0.3, -half * 1.15, top + half * 0.2, -half * 0.55, top);
    pen.quadraticCurveTo(0, top - half * 0.28, half * 0.55, top);
    pen.bezierCurveTo(half * 1.15, top + half * 0.2, half * 0.95, half * 0.3, half * 0.62, bottom);
    pen.quadraticCurveTo(0, bottom + half * 0.2, -half * 0.62, bottom);
    pen.closePath();
    const paper = pen.createRadialGradient(0, half * 0.75, half * 0.1, 0, half * 0.2, half * 1.9);
    paper.addColorStop(0, '#fff6d8');
    paper.addColorStop(0.28, toneOf(color, 1 + 0.55 * flame));
    paper.addColorStop(0.7, toneOf(color, 1));
    paper.addColorStop(1, toneOf(color, 0.72));
    pen.fillStyle = paper;
    pen.fill();
    // Ribs under the paper.
    pen.strokeStyle = shade('#5a2408', 0.16);
    pen.lineWidth = Math.max(0.6, half * 0.035);
    pen.beginPath();
    for (const side of [-0.42, 0, 0.42]) {
      pen.moveTo(side * half * 1.05, top + half * 0.02);
      pen.quadraticCurveTo(side * half * 2.1, 0, side * half * 1.25, bottom + half * 0.06);
    }
    pen.stroke();
    pen.fillStyle = shade('#6b2d0c', 0.55);
    pen.beginPath();
    pen.ellipse(0, bottom + half * 0.03, half * 0.62, half * 0.11, 0, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = '#fffbe8';
    pen.beginPath();
    pen.ellipse(0, bottom - half * 0.08, half * 0.13, half * 0.26 * flame, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && light(stage.size.width, stage.size.height),
    paint(passed) {
      if (!stage) return false;
      // Without motion no time passes, so every repaint gives the same picture.
      const seconds = still ? 0 : passed;
      const { pen, size, ink } = stage;
      time += seconds;
      if (!still) {
        for (const one of lanterns) {
          if (!hand) continue;
          // Air from the hand moves them aside, gently.
          const x = one.x - hand.x;
          const y = one.y - hand.y;
          const far = Math.hypot(x, y) || 1;
          if (far > 130) continue;
          const push = (1 - far / 130) * 420 * seconds;
          one.speedX += (x / far) * push;
          one.speedY += (y / far) * push;
        }
        lanterns = lanterns.flatMap((one) => {
          if (rise(one, size, settings.size, settings.speed, time, seconds)) return [one];
          if (one.extra) return [];
          // The next one comes from below.
          next += 1;
          const fresh = newLantern(size, next, Math.random);
          return [{ ...fresh, y: size.height + halfOf(fresh, settings.size) * 3 }];
        });
      }
      const night = rgbOf(ink())[1] > 0.5;
      pen.clearRect(0, 0, size.width, size.height);
      for (const one of lanterns.toSorted((left, right) => left.near - right.near)) {
        paintLantern(pen, one, night);
      }
      return !still;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        hand = stage.placeOf(event);
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        next += 1;
        const one = newLantern(stage.size, next, Math.random, stage.placeOf(event));
        const extra = lanterns.filter((lantern) => lantern.extra);
        // A whole sky full is enough. The oldest one makes room.
        if (extra.length >= MOST_EXTRA) lanterns = lanterns.filter((old) => old !== extra[0]);
        lanterns.push(one);
        playSound('note', next % 8);
        stage.wake();
      },
      { signal, passive: true },
    );
    const leave = () => {
      hand = null;
    };
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(changed: LanternSettings) {
      const same = changed.count === settings.count;
      settings = changed;
      if (!same && stage.size.width > 0) light(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
