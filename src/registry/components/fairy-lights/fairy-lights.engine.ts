import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { drawLights, type Bulb } from './fairy-lights.draw';
import { brushRope, hangRope, STEP, swingRope, unrest, type Rope } from './fairy-lights.rope';

export interface FairySettings {
  colors: readonly string[];
  strings: number;
  gap: number;
  wind: number;
  twinkle: boolean;
}

const REACH = 80;
/** A click this close to a bulb switches it. */
const TOUCH = 34;
/** Pixels a second of the light that runs along the strings. */
const RUN = 900;

const limit = (way: number) => Math.max(-3, Math.min(3, way * 0.09));

interface Line {
  rope: Rope;
  bulbs: Bulb[];
}

export function createFairyLights({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<FairySettings>) {
  let settings = first;
  let lines: Line[] = [];
  let time = 0;
  let owed = 0;
  let pointer: Spot | null = null;
  let flash: (Spot & { age: number }) | null = null;

  function hang(width: number, height: number) {
    const { strings, gap, colors } = settings;
    lines = Array.from({ length: strings }, (_, row) => {
      const room = height / strings;
      const rope = hangRope(width, row * room + 10, gap, Math.min(room * 0.42, width * 0.12));
      for (let step = 0; step < 240; step += 1) swingRope(rope, () => 0);
      const was = lines[row]?.bulbs;
      const bulbs = rope.bulbs.map((_bulb, at) => ({
        color: colors[(at + row * 2) % colors.length] ?? '#ffc53d',
        on: was?.[at]?.on ?? true,
        light: was?.[at]?.on === false ? 0 : 1,
      }));
      return { rope, bulbs };
    });
  }

  const windAt = (x: number) =>
    settings.wind *
    (Math.sin(time * 1.1 + x * 0.004) * 190 + Math.sin(time * 2.7 + x * 0.011) * 90);

  /** Brings the light of a bulb closer to what it should be. Returns whether it still changes. */
  function shine(bulb: Bulb, own: number, end: Spot, seconds: number) {
    const glimmer = settings.twinkle && !still ? 0.13 * Math.sin(time * 2.2 + own * 2.4) - 0.1 : 0;
    let goal = bulb.on ? 1 + glimmer : 0;
    if (flash) {
      const off = (Math.hypot(end.x - flash.x, end.y - flash.y) - flash.age * RUN) / 90;
      goal += 1.1 * Math.exp(-off * off);
    }
    bulb.light += (goal - bulb.light) * (1 - Math.exp(-seconds * 14));
    return Math.abs(goal - bulb.light) > 0.01;
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && hang(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      time += seconds;
      if (flash) {
        flash.age += seconds;
        if (flash.age * RUN > size.width + size.height + 300) flash = null;
      }
      let busy = settings.twinkle || settings.wind > 0 || flash !== null;
      if (!still) {
        // Steps of the same length, so every screen shows the same movement.
        for (owed += seconds; owed >= STEP; owed -= STEP) {
          for (const { rope } of lines) swingRope(rope, windAt);
        }
      }
      pen.clearRect(0, 0, size.width, size.height);
      for (const { rope, bulbs } of lines) {
        for (const [at, bulb] of bulbs.entries()) {
          const end = rope.bulbs[at]?.end;
          if (end && shine(bulb, at, end, seconds)) busy = true;
        }
        drawLights(pen, rope, bulbs, ink());
        if (unrest(rope) > 0.02) busy = true;
      }
      return !still && busy;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  function bulbAt({ x, y }: Spot) {
    let found: Bulb | null = null;
    let least = TOUCH;
    for (const { rope, bulbs } of lines) {
      for (const [at, { end }] of rope.bulbs.entries()) {
        const far = Math.hypot(end.x - x, end.y - y);
        if (far < least) {
          least = far;
          found = bulbs[at] ?? null;
        }
      }
    }
    return found;
  }

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        const next = stage.placeOf(event);
        if (pointer) {
          const push = { x: limit(next.x - pointer.x), y: limit(next.y - pointer.y) };
          for (const { rope } of lines) brushRope(rope, next, push, REACH);
        }
        pointer = next;
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        const place = stage.placeOf(event);
        const bulb = bulbAt(place);
        if (bulb) {
          bulb.on = !bulb.on;
          playSound(bulb.on ? 'on' : 'off');
        } else {
          flash = { ...place, age: 0 };
          playSound('whoosh');
        }
        for (const { rope } of lines) brushRope(rope, place, { x: 0, y: -2.4 }, REACH * 1.6);
        stage.wake();
      },
      { signal, passive: true },
    );
    const leave = () => {
      pointer = null;
    };
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(next: FairySettings) {
      const same =
        next.strings === settings.strings &&
        next.gap === settings.gap &&
        next.colors === settings.colors;
      settings = next;
      if (!same && stage.size.width > 0) hang(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
