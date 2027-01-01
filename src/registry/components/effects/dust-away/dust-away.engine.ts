import { edgeAt, END, flightOf, RAGGED, roomAt, type Grain } from './dust-away.motion';
import { grainsOf } from './dust-away.grains';

export interface DustSettings {
  gone: boolean;
  from: 'left' | 'right';
  grain: number;
  wind: number;
  onGone: (() => void) | undefined;
}

interface Parts {
  /** Gives up its height. */
  place: HTMLElement;
  /** The thing itself. */
  thing: HTMLElement;
  canvas: HTMLCanvasElement;
  settings: DustSettings;
  still: boolean;
}

/** Room for the dust on every side. */
const AROUND = 150;
/** It comes back a little faster than it goes. */
const BACK = 1.35;

export function createDust({ place, thing, canvas, settings: first, still }: Parts) {
  let settings = first;
  let time = first.gone ? END : 0;
  let grains: Grain[] = [];
  let size = { width: 0, height: 0 };
  let frame = 0;
  let last = 0;
  const pen = canvas.getContext('2d');

  /** What is left of the thing: everything the edge has not reached. */
  function show() {
    const isWhole = time <= 0;
    const isGone = time >= END;
    const edge = edgeAt(time);
    const way = settings.from === 'left' ? 'to right' : 'to left';
    thing.style.maskImage =
      isWhole || still
        ? ''
        : `linear-gradient(${way}, transparent ${(edge - RAGGED) * 100}%, #000 ${edge * 100}%)`;
    thing.style.opacity = still && !isWhole ? String(Math.max(0, 1 - time * 4)) : '';
    thing.style.visibility = isGone ? 'hidden' : '';
    place.style.gridTemplateRows = isWhole ? '' : `${roomAt(time)}fr`;
    thing.style.overflow = time > 0 ? 'clip' : '';
    canvas.style.display = isWhole || isGone || still ? 'none' : '';
  }

  function draw() {
    if (!pen || still) return;
    const pixel = canvas.width / (size.width + AROUND * 2);
    pen.setTransform(pixel, 0, 0, pixel, AROUND * pixel, AROUND * pixel);
    pen.clearRect(-AROUND, -AROUND, size.width + AROUND * 2, size.height + AROUND * 2);
    const look = { width: size.width, from: settings.from, wind: settings.wind };
    for (const grain of grains) {
      const flight = flightOf(grain, time, look);
      if (!flight) continue;
      const wide = settings.grain * flight.size;
      pen.globalAlpha = flight.seen;
      pen.fillStyle = grain.color;
      pen.fillRect(flight.x - wide / 2, flight.y - wide / 2, wide, wide);
    }
  }

  /** Looks at the thing once, while it is whole. */
  function prepare() {
    if (still) return;
    const box = thing.getBoundingClientRect();
    size = { width: box.width, height: box.height };
    grains = grainsOf(thing, settings.grain);
    const pixel = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round((size.width + AROUND * 2) * pixel);
    canvas.height = Math.round((size.height + AROUND * 2) * pixel);
    canvas.style.width = `${size.width + AROUND * 2}px`;
    canvas.style.height = `${size.height + AROUND * 2}px`;
  }

  function tick(now: number) {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += settings.gone ? seconds : -seconds * BACK;
    time = Math.max(0, Math.min(END, time));
    show();
    draw();
    const isThere = settings.gone ? time >= END : time <= 0;
    frame = isThere ? 0 : requestAnimationFrame(tick);
    if (isThere && settings.gone) settings.onGone?.();
  }
  function wake() {
    if (frame !== 0) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  show();

  return {
    change(next: DustSettings) {
      const turned = next.gone !== settings.gone;
      settings = next;
      if (!turned) return;
      if (next.gone && time <= 0) prepare();
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
    },
  };
}
