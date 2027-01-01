import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { flutter, newButterfly, startle, type Butterfly } from './butterflies.motion';
import { createPainter, type Wings } from './butterflies.painter';

export interface ButterflySettings {
  colors: readonly string[];
  count: number;
  size: number;
  calm: number;
}

/** A hand that is quiet for this long, in seconds, gets a visit. */
const TRUST = 0.9;
const NEAR = 90;

const mix = (color: string, light: number) => {
  const parts = rgbOf(color).map((part) =>
    light < 1 ? part * light : part + (1 - part) * (light - 1),
  );
  return `rgb(${parts.map((part) => Math.round(part * 255)).join(' ')})`;
};

export function createButterflies({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<ButterflySettings>) {
  /** Made with the first picture, because its shapes need a browser. */
  let paintOne: ReturnType<typeof createPainter> | null = null;
  let settings = first;
  let all: Butterfly[] = [];
  let wings: Wings[] = [];
  let hand: (Spot & { quiet: number }) | null = null;

  function gather(width: number, height: number) {
    all = Array.from({ length: settings.count }, (_, at) => {
      const one = all[at];
      return one && one.x < width && one.y < height
        ? one
        : newButterfly({ width, height }, Math.random);
    });
    wings = settings.colors.map((color) => ({
      base: mix(color, 1.12),
      tip: mix(color, 0.76),
      edge: mix(color, 0.24),
    }));
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && gather(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      if (hand) hand.quiet += seconds;
      if (!still) {
        for (const [at, one] of all.entries()) {
          // The first few trust a quiet hand, and sit down around it.
          const guests = Math.min(4, Math.ceil(all.length / 3));
          if (hand && hand.quiet > TRUST && at < guests && one.fear === 0) {
            const turn = (at / guests) * Math.PI * 2 + 0.6;
            const seat = { x: hand.x + Math.cos(turn) * 56, y: hand.y + Math.sin(turn) * 56 };
            if (Math.hypot(one.x - seat.x, one.y - seat.y) > 8) {
              one.goal = seat;
              one.rest = 0;
            }
          }
          flutter(one, size, settings.calm, seconds, Math.random);
        }
      }
      paintOne ??= createPainter();
      pen.clearRect(0, 0, size.width, size.height);
      for (const [at, one] of all.entries()) {
        const look = wings[at % wings.length];
        if (look) paintOne(pen, one, look, settings.size * 1.55 * (0.85 + one.own * 0.4));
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
        const place = stage.placeOf(event);
        const way = hand ? Math.hypot(place.x - hand.x, place.y - hand.y) : 0;
        // A tremble does not frighten them.
        hand = { ...place, quiet: way < 3 ? (hand?.quiet ?? 0) : 0 };
        if (way < 3) return;
        for (const one of all) {
          if (one.fear === 0 && Math.hypot(one.x - place.x, one.y - place.y) < NEAR) {
            startle(one, place, stage.size, Math.random);
          }
        }
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        const place = stage.placeOf(event);
        hand = { ...place, quiet: 0 };
        for (const one of all) {
          if (Math.hypot(one.x - place.x, one.y - place.y) < 340) {
            startle(one, place, stage.size, Math.random);
          }
        }
        playSound('whoosh');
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
    change(next: ButterflySettings) {
      settings = next;
      if (stage.size.width > 0) gather(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
