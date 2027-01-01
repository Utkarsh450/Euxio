import { createPaintLoop } from '@/registry/core/canvas';
import { capturePointer, rubberBand } from '@/registry/core/pointer';
import { near, swing, type Stage, type Swinging } from '@/registry/core/stage-loop';

export interface FanOptions {
  count: number;
  start: number;
  spread: number;
  reach: number;
  onFront: (index: number) => void;
}

export interface FanStage extends Stage<FanOptions> {
  goTo: (index: number) => void;
  /** True while the click that ends a drag arrives. */
  wasDragged: () => boolean;
}

const DRAG = 5;

/** Where a card comes to rest after it was let go at this speed, in cards a second. */
export const restOf = (at: number, speed: number, count: number) =>
  Math.max(0, Math.min(count - 1, Math.round(at + Math.max(-3, Math.min(3, speed * 0.24)))));

/** Cards held at one point below them. They swing past like the pages of a fan. */
export function createFanStage(root: HTMLElement, first: FanOptions, still: boolean): FanStage {
  const cards = () => root.querySelectorAll<HTMLElement>('[data-card]');
  let options = first;
  let goal = first.start;
  let front = goal;
  const turn: Swinging = { at: goal, speed: 0 };
  /** The fan opens a little while a pointer is over it. */
  let open = 0;
  let isOver = false;
  const lean = { x: 0, y: 0 };
  const wish = { x: 0, y: 0 };
  let drag: { x: number; from: number; last: number; time: number; moved: boolean } | null = null;
  let dragged = false;

  function show(index: number) {
    if (index === front) return;
    front = index;
    options.onFront(index);
  }

  function paint(seconds: number): boolean {
    let moving = false;
    if (!drag?.moved) {
      if (still) Object.assign(turn, { at: goal, speed: 0 });
      else moving = swing(turn, goal, seconds, { stiff: 130, calm: 17 });
    }
    const rate = still ? Infinity : 8;
    open = near(open, isOver ? 1 : 0, seconds, rate);
    lean.x = near(lean.x, wish.x, seconds, rate);
    lean.y = near(lean.y, wish.y, seconds, rate);
    const step = options.spread * (0.9 + open * 0.1);
    cards().forEach((card, index) => {
      const off = index - turn.at;
      const far = Math.abs(off);
      const near1 = Math.max(0, 1 - far);
      const angle = off * step;
      card.style.transformOrigin = `50% ${50 + options.reach * 100}%`;
      card.style.transform =
        `rotate(${angle}deg) translate3d(0, ${-near1 * 5}%, 0) scale(${1 + near1 * 0.07}) ` +
        `rotateX(${-lean.y * near1 * 9}deg) rotateY(${lean.x * near1 * 12}deg)`;
      card.style.zIndex = String(100 - Math.round(far * 10));
      card.style.opacity = String(Math.max(0, Math.min(1, 4.6 - far)));
      card.style.setProperty('--dim', String(Math.min(0.42, far * 0.16)));
    });
    return (
      moving ||
      Math.abs(open - (isOver ? 1 : 0)) + Math.abs(lean.x - wish.x) + Math.abs(lean.y - wish.y) >
        0.004
    );
  }

  const loop = createPaintLoop(root, paint);
  const events = new AbortController();
  const { signal } = events;
  const listen = (type: 'pointerdown' | 'pointermove', act: (event: PointerEvent) => void) =>
    root.addEventListener(type, act, { signal });

  listen('pointerdown', (event) => {
    dragged = false;
    if (event.button !== 0) return;
    drag = { x: event.clientX, from: turn.at, last: turn.at, time: event.timeStamp, moved: false };
  });
  listen('pointermove', (event) => {
    const box = root.getBoundingClientRect();
    if (event.pointerType === 'mouse') {
      isOver = true;
      wish.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      wish.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    }
    loop.wake();
    if (!drag) return;
    const moved = event.clientX - drag.x;
    if (!drag.moved && Math.abs(moved) < DRAG) return;
    if (!drag.moved) capturePointer(root, event.pointerId);
    drag.moved = true;
    dragged = true;
    // One card for the distance that its top travels.
    const card = cards()[0];
    const high = card?.offsetHeight ?? 1;
    const arc = high * (options.reach + 0.4) * ((options.spread * Math.PI) / 180);
    const wanted = drag.from - moved / Math.max(24, arc);
    const inside = Math.max(0, Math.min(options.count - 1, wanted));
    const at = inside + rubberBand(wanted - inside, 0.7);
    const seconds = (event.timeStamp - drag.time) / 1000;
    if (seconds > 0) turn.speed = near(turn.speed, (at - drag.last) / seconds, seconds, 30);
    Object.assign(drag, { last: at, time: event.timeStamp });
    turn.at = at;
    show(restOf(at, 0, options.count));
  });
  const letGo = () => {
    if (drag?.moved) {
      goal = restOf(turn.at, turn.speed, options.count);
      show(goal);
      loop.wake();
    }
    drag = null;
  };
  root.addEventListener('pointerup', letGo, { signal });
  root.addEventListener('pointercancel', letGo, { signal });
  root.addEventListener(
    'pointerleave',
    () => {
      isOver = false;
      Object.assign(wish, { x: 0, y: 0 });
      loop.wake();
    },
    { signal },
  );

  return {
    change(next) {
      options = next;
      goal = Math.min(goal, next.count - 1);
      show(goal);
      loop.wake();
    },
    goTo(index) {
      goal = restOf(index, 0, options.count);
      show(goal);
      loop.wake();
    },
    wasDragged: () => dragged,
    destroy() {
      events.abort();
      loop.destroy();
    },
  };
}
