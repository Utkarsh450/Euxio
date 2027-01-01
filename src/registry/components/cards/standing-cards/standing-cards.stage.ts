import { createPaintLoop } from '@/registry/core/canvas';
import { capturePointer } from '@/registry/core/pointer';
import { near, type Stage } from '@/registry/core/stage-loop';
import { makeRow, pushCard, raiseRow, stepRow } from './standing-cards.physics';

/** The height of a card, in widths. */
const HIGH = 4 / 3;
const YAW = { rest: -46, least: -72, most: -16 };
const PITCH = { rest: -17, least: -40, most: -5 };
/** Pixels until a press becomes a drag. */
const DRAG = 6;
const within = (value: number, { least, most }: { least: number; most: number }) =>
  Math.max(least, Math.min(most, value));

export interface StandingOptions {
  count: number;
  gap: number;
  push: number;
  rest: number;
}

export interface StandingStage extends Stage<StandingOptions> {
  /** The card under the pointer or with the focus. -1 for none. */
  point: (index: number) => void;
  /** Tips the card. False when this click is only the end of a drag. */
  press: (index: number) => boolean;
}

/** Stands the cards up, tips them, and turns the floor they stand on. */
export function createStandingStage(
  root: HTMLElement,
  first: StandingOptions,
  still: boolean,
): StandingStage {
  const floor = root.querySelector<HTMLElement>('[data-floor]');
  const rate = still ? Infinity : 9;
  const goal = { yaw: YAW.rest, pitch: PITCH.rest };
  const now = { ...goal };
  let options = first;
  let row = makeRow(options.count);
  /** For each card: how far it is lifted, and moved out of the way. */
  let places = row.map(() => ({ lift: 0, shift: 0 }));
  let over = -1;
  let lain = 0;
  let drag: { x: number; y: number; yaw: number; pitch: number; moved: boolean } | null = null;
  let wasDragged = false;

  function paintCard(slot: Element, index: number, width: number, seconds: number, down: boolean) {
    const [shadow, card] = slot.children;
    const state = row[index];
    const place = places[index];
    if (!(slot instanceof HTMLElement && card instanceof HTMLElement)) return false;
    if (!(shadow instanceof HTMLElement) || !state || !place) return false;
    const lift = over === index && state.state === 'up' ? 1 : 0;
    // Those in front of it step aside, so it can be seen.
    const shift = over < 0 || down || index === over ? 0 : index < over ? 0.62 : -0.12;
    place.lift = near(place.lift, lift, seconds, rate);
    place.shift = near(place.shift, shift, seconds, rate);

    const deep = (((options.count - 1) / 2 - index) * options.gap + place.shift) * width;
    const long = 0.16 + 0.84 * Math.sin((Math.max(0, state.at) * Math.PI) / 180);
    slot.style.transform = `translate3d(0, 0, ${deep}px)`;
    card.style.transform = `translate3d(0, ${-place.lift * width * 0.1}px, 0) rotateX(${state.at - place.lift * 7}deg) scale(${1 + place.lift * 0.04})`;
    shadow.style.transform = `translate3d(0, 1px, 0) rotateX(90deg) scaleY(${long})`;
    shadow.style.opacity = String(0.85 - place.lift * 0.35);
    return Math.abs(place.lift - lift) + Math.abs(place.shift - shift) > 0.002;
  }

  function paint(seconds: number): boolean {
    if (!floor) return false;
    let moving = stepRow(row, options.gap / HIGH, seconds);
    const down = row.some(({ state }) => state === 'falling');
    lain = down && !moving ? lain + seconds : 0;
    if (down && lain > options.rest) raiseRow(row);
    moving ||= down;

    now.yaw = near(now.yaw, goal.yaw, seconds, rate);
    now.pitch = near(now.pitch, goal.pitch, seconds, rate);
    if (Math.abs(now.yaw - goal.yaw) + Math.abs(now.pitch - goal.pitch) > 0.02) moving = true;
    floor.style.transform = `rotateX(${now.pitch}deg) rotateY(${now.yaw}deg)`;
    const width = floor.offsetWidth;
    [...floor.children].forEach((slot, index) => {
      if (paintCard(slot, index, width, seconds, down)) moving = true;
    });
    return moving;
  }

  const loop = createPaintLoop(root, paint);
  const sizes = new ResizeObserver(() => loop.wake());
  sizes.observe(root);
  const events = new AbortController();
  const { signal } = events;
  root.addEventListener(
    'pointerdown',
    (event) => {
      wasDragged = false;
      if (event.button === 0) drag = { x: event.clientX, y: event.clientY, ...goal, moved: false };
    },
    { signal },
  );
  root.addEventListener(
    'pointermove',
    (event) => {
      if (!drag) return;
      const [x, y] = [event.clientX - drag.x, event.clientY - drag.y];
      if (!drag.moved && Math.hypot(x, y) < DRAG) return;
      if (!drag.moved) capturePointer(root, event.pointerId);
      drag.moved = true;
      wasDragged = true;
      goal.yaw = within(drag.yaw + x * 0.16, YAW);
      goal.pitch = within(drag.pitch - y * 0.12, PITCH);
      loop.wake();
    },
    { signal },
  );
  const letGo = () => {
    drag = null;
  };
  root.addEventListener('pointerup', letGo, { signal });
  root.addEventListener('pointercancel', letGo, { signal });

  return {
    change(next) {
      if (next.count !== options.count) {
        row = makeRow(next.count);
        places = row.map(() => ({ lift: 0, shift: 0 }));
      }
      options = next;
      loop.wake();
    },
    point(index) {
      if (drag?.moved) return;
      over = index;
      loop.wake();
    },
    press(index) {
      if (wasDragged) return false;
      if (!still) pushCard(row, index, options.push * 62);
      loop.wake();
      return true;
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
