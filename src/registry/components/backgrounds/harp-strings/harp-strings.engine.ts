import { createPaintLoop } from '@/registry/core/canvas';
import {
  bent,
  holdAt,
  overtonesOf,
  passed,
  placeOf,
  strengthOf,
  swung,
  type Swing,
} from './harp-strings.motion';

export interface HarpSettings {
  strings: number;
  colors: readonly string[];
  pull: number;
  idle: boolean;
  onPluck: (string: number) => void;
}

/** Points of a line that is not straight. */
const POINTS = 28;
const BREEZE_EVERY = 3.4;
const STILL = 0.25;

/** Draws the strings on `canvas` and lets the pointer over `host` play them. */
export function createHarp(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  first: HarpSettings,
  still: boolean,
) {
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  let settings = first;
  let width = 1;
  let height = 1;
  let ink = getComputedStyle(canvas).color;
  let breeze = BREEZE_EVERY - 0.8;
  let pointer: { x: number; y: number } | null = null;
  let held = new Set<number>();
  let swings = new Map<number, Swing>();

  const shift = (string: number) =>
    pointer ? pointer.x - placeOf(string, settings.strings, width) : 0;

  function letGo(string: number, size: number, at: number) {
    held.delete(string);
    swings.set(string, { at, size, time: 0 });
    if (Math.abs(size) > 2) settings.onPluck(string);
  }

  function line(place: number, offsetAt: (along: number) => number) {
    if (!pen) return;
    pen.beginPath();
    pen.moveTo(place, 0);
    for (let point = 1; point <= POINTS; point += 1) {
      const along = point / POINTS;
      pen.lineTo(place + offsetAt(along), along * height);
    }
    pen.stroke();
  }

  function draw() {
    if (!pen) return;
    const { strings, colors, pull } = settings;
    pen.clearRect(0, 0, width, height);
    pen.lineWidth = 1.25;
    pen.strokeStyle = ink;
    pen.globalAlpha = 0.2;
    pen.beginPath();
    for (let string = 0; string < strings; string += 1) {
      if (held.has(string) || swings.has(string)) continue;
      const place = placeOf(string, strings, width);
      pen.moveTo(place, 0);
      pen.lineTo(place, height);
    }
    pen.stroke();
    const rainbow = pen.createLinearGradient(0, 0, width, 0);
    for (const [turn, color] of colors.entries())
      rainbow.addColorStop(turn / (colors.length - 1), color);
    for (const string of new Set([...held, ...swings.keys()])) {
      const place = placeOf(string, strings, width);
      const swing = swings.get(string);
      const size = held.has(string) ? shift(string) : 0;
      const at = holdAt((pointer?.y ?? 0) / height);
      const overtones = swing ? overtonesOf(swing) : [];
      const offsetAt = held.has(string)
        ? (along: number) => bent(along, at, size)
        : (along: number) => swung(along, overtones);
      const energy = Math.min(
        1,
        (held.has(string) ? pull : swing ? strengthOf(swing) : 0) / Math.min(14, pull),
      );
      pen.lineWidth = 1.25 + energy;
      pen.strokeStyle = ink;
      pen.globalAlpha = 0.2 * (1 - energy);
      line(place, offsetAt);
      pen.strokeStyle = rainbow;
      pen.globalAlpha = energy;
      line(place, offsetAt);
    }
    pen.globalAlpha = 1;
  }

  const loop = createPaintLoop(host, (seconds) => {
    if (settings.idle && !pointer && !still) {
      breeze += seconds;
      if (breeze > BREEZE_EVERY) {
        breeze = 0;
        for (let string = 0; string < settings.strings; string += 1) {
          if (swings.has(string)) continue;
          swings.set(string, { at: 0.5, size: 9, time: (-1.3 * string) / settings.strings });
        }
      }
    }
    for (const [string, swing] of swings) {
      swing.time += seconds;
      if (swing.time > 0 && strengthOf(swing) < STILL) swings.delete(string);
    }
    draw();
    return !still && (swings.size > 0 || settings.idle);
  });

  const sizes = new ResizeObserver(() => {
    const pixel = Math.min(2, window.devicePixelRatio);
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    canvas.width = Math.round(width * pixel);
    canvas.height = Math.round(height * pixel);
    pen.setTransform(pixel, 0, 0, pixel, 0, 0);
    draw();
    loop.wake();
  });
  sizes.observe(host);

  const events = new AbortController();
  const { signal } = events;
  const placeIn = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    const scale = width / (box.width || 1);
    return { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
  };
  const move = (event: PointerEvent) => {
    const next = placeIn(event);
    const before = pointer ?? next;
    for (const string of passed(before.x, next.x, settings.strings, width)) {
      swings.delete(string);
      held.add(string);
    }
    pointer = next;
    const at = holdAt(next.y / height);
    for (const string of held) {
      const out = shift(string);
      if (Math.abs(out) > settings.pull) letGo(string, Math.sign(out) * settings.pull, at);
    }
    loop.wake();
  };
  const leave = () => {
    const at = holdAt((pointer?.y ?? 0) / height);
    for (const string of held) letGo(string, shift(string), at);
    pointer = null;
    breeze = 0;
    loop.wake();
  };
  /** A tap goes through all strings, like a stone in a pond. */
  const strum = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const { x, y } = placeIn(event);
    for (let string = 0; string < settings.strings; string += 1) {
      const far = Math.abs(placeOf(string, settings.strings, width) - x) / width;
      held.delete(string);
      swings.set(string, { at: holdAt(y / height), size: 26 * (1 - far * 0.8), time: -far * 0.9 });
    }
    settings.onPluck(
      Math.min(settings.strings - 1, Math.max(0, Math.floor((x / width) * settings.strings))),
    );
    loop.wake();
  };
  if (!still) {
    host.addEventListener('pointermove', move, { signal, passive: true });
    host.addEventListener('pointerdown', strum, { signal, passive: true });
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }
  // The canvas has a short transition on its color, so it reports when the theme changes.
  canvas.addEventListener(
    'transitionend',
    () => {
      ink = getComputedStyle(canvas).color;
      draw();
    },
    { signal },
  );

  return {
    change(next: HarpSettings) {
      if (next.strings !== settings.strings) {
        held = new Set();
        swings = new Map();
      }
      settings = next;
      loop.wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
