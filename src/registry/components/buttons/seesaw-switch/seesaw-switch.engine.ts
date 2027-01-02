import { createPaintLoop, rgbOf, type Rgb } from '@/registry/core/canvas';
import { scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near, swing } from '@/registry/core/stage-loop';
import { createLetters } from './seesaw-switch.letters';
import { inksOf, paintSeesaw, WILD } from './seesaw-switch.painter';
import { pairUp } from './seesaw-switch.signs';
import { WIDE } from './seesaw-switch.space';
import type { SignPicture } from './seesaw-switch.types';

export interface SeesawSettings {
  isOn: boolean;
  words: readonly [string, string];
  lights: readonly [string, string];
  pictures: readonly [SignPicture, SignPicture];
}
/** Seconds that the letters need for the whole flight. */
const FLIGHT = 0.95;
/** From one picture to the next while nothing happens, in seconds. */
const CALM = 1 / 21;
const nothing = {
  change: () => undefined,
  pull: () => undefined,
  letGo: () => null,
  destroy: () => undefined,
};
const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));
const sideOf = (isOn: boolean) => (isOn ? -1 : 1);

function lettersFor({ pictures }: SeesawSettings, lights: readonly [Rgb, Rgb]) {
  const all = [...pictures.flat(), WILD].join('');
  const [off, on, glow] = inksOf(lights);
  return [createLetters(all, off), createLetters(all, on), createLetters(all, glow)] as const;
}

/** Tips the board, sends the letters over, and keeps an eye on the pointer. */
export function createSeesaw(host: HTMLElement, first: SeesawSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute max-w-none';
  const pen = canvas.getContext('2d');
  if (!pen) return nothing;
  host.append(canvas);
  const events = new AbortController();
  let flyers = pairUp(...first.pictures);
  let lights: readonly [Rgb, Rgb] = [rgbOf(first.lights[0]), rgbOf(first.lights[1])];
  let letters = lettersFor(first, lights);
  /** Seconds since the last picture was painted. */
  let waited = 0;
  const tip = { at: sideOf(first.isOn), speed: 0 };
  let flight = first.isOn ? 1 : 0;
  let night = flight;
  let time = 0;
  /** Where a hand pulls it to. */
  let pulled: number | null = null;
  let wasUp = tip.at > 0;
  const look = { x: 0, y: 0, toX: 0, toY: 0 };
  const pointer = { x: 0, y: 0, much: 0, isHere: false };
  const size = { width: 1, height: 1, scale: 1 };

  function paint(seconds: number): boolean {
    if (!pen) return false;
    time += seconds;
    const rest = sideOf(settings.isOn);
    // The end below the pointer gives way a little, before anything is pressed.
    const leans = pointer.isHere && Math.sign(pointer.x) === rest ? 0.16 : 0;
    const goal = pulled ?? rest * (1 - leans);
    if (still) Object.assign(tip, { at: pulled ?? rest, speed: 0 });
    else
      swing(
        tip,
        goal,
        seconds,
        pulled === null ? { stiff: 120, calm: 12 } : { stiff: 420, calm: 34 },
      );
    const isUp = tip.at > 0;
    if (isUp !== wasUp) {
      wasUp = isUp;
      playSound('tick', isUp ? 2 : -4);
    }
    const to = pulled === null ? settings.isOn : tip.at < 0;
    if (still) flight = to ? 1 : 0;
    else flight = Math.max(0, Math.min(1, flight + (to ? seconds : -seconds) / FLIGHT));
    night = still ? flight : near(night, to ? 1 : 0, seconds, 6);
    look.x = near(look.x, look.toX, seconds, 5);
    look.y = near(look.y, look.toY, seconds, 5);
    pointer.much = near(pointer.much, pointer.isHere ? 1 : 0, seconds, 9);
    // At rest only the light on the ground moves, and that looks the same with a third of the pictures.
    waited += seconds;
    const isCalm =
      pulled === null &&
      Math.abs(tip.at - goal) + Math.abs(tip.speed) < 0.004 &&
      flight === (to ? 1 : 0) &&
      Math.abs(look.x - look.toX) + Math.abs(look.y - look.toY) < 0.001 &&
      !pointer.isHere &&
      pointer.much < 0.01;
    if (isCalm && seconds > 0 && waited < CALM) return !still;
    waited = 0;
    const pixel = canvas.width / size.width;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(
      pixel * size.scale,
      0,
      0,
      pixel * size.scale,
      canvas.width / 2,
      canvas.height * 0.53,
    );
    paintSeesaw(pen, {
      tip: limit(tip.at, 1.25),
      flight,
      night,
      turn: look.x,
      lean: look.y,
      time: still ? 0 : time,
      pointer,
      flyers,
      words: settings.words,
      letters,
      lights,
    });
    return !still;
  }
  const loop = createPaintLoop(host, paint);

  const sizes = new ResizeObserver(() => {
    const [width, height] = [Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)];
    size.scale = width / WIDE;
    // Room for the light, but never more than the page has.
    const box = host.getBoundingClientRect();
    const beside = Math.max(
      0,
      Math.min(width * 0.5, box.left, document.documentElement.clientWidth - box.right),
    );
    const above = width * 0.24;
    size.width = width + beside * 2;
    size.height = height + above * 2;
    Object.assign(canvas.style, {
      left: `${-beside}px`,
      top: `${-above}px`,
      width: `${size.width}px`,
      height: `${size.height}px`,
    });
    const pixel = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(size.width * pixel);
    canvas.height = Math.round(size.height * pixel);
    paint(0);
    loop.wake();
  });
  sizes.observe(host);
  window.addEventListener(
    'pointermove',
    (event) => {
      const box = host.getBoundingClientRect();
      const scale = scaleOf(host) * size.scale;
      const [x, y] = [
        (event.clientX - box.left - box.width / 2) / scale,
        (event.clientY - box.top - box.height / 2) / scale,
      ];
      pointer.isHere =
        event.pointerType === 'mouse' &&
        Math.abs(x) < WIDE / 2 &&
        Math.abs(y) < box.height / scale / 2;
      pointer.x = x;
      pointer.y = y - 10;
      if (still || event.pointerType !== 'mouse') return;
      look.toX = limit(x / 900, 1) * 0.16;
      look.toY = limit(y / 700, 1) * -0.12;
    },
    { signal: events.signal, passive: true },
  );

  return {
    change(next: SeesawSettings) {
      if (next.pictures !== settings.pictures) flyers = pairUp(...next.pictures);
      if (next.pictures !== settings.pictures || next.lights.join() !== settings.lights.join()) {
        lights = [rgbOf(next.lights[0]), rgbOf(next.lights[1])];
        letters = lettersFor(next, lights);
      }
      settings = next;
      if (still) paint(0);
      loop.wake();
    },
    /** A hand on one end moves it by so many pixels down. */
    pull(end: number, down: number) {
      const by = (down / (46 * size.scale)) * -end;
      pulled = limit(sideOf(settings.isOn) + by, 1.12);
      if (still) paint(0);
      loop.wake();
    },
    /** Says to which side it falls now. */
    letGo(): boolean | null {
      if (pulled === null) return null;
      const isOn = pulled < 0;
      pulled = null;
      return isOn;
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
    },
  };
}
