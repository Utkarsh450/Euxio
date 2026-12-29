import { createPaintLoop } from '@/registry/core/canvas';
import { capturePointer } from '@/registry/core/pointer';
import { swing, type Stage, type Swinging } from '@/registry/core/stage-loop';

export interface TossOptions {
  count: number;
  playing: boolean;
  height: number;
  flips: number;
  onMoved: (count: number) => void;
}

export interface TossStage extends Stage<TossOptions> {
  /** How many cards should lie on the right. */
  goTo: (moved: number) => void;
}

const DRAG = 5;
/** Seconds between two cards while it plays. */
const PAUSE = 0.62;
const ease = (part: number) => part * part * (3 - 2 * part);

/**
 * How a card lies or flies. `moved` is how many cards are on the right, with a part for the one in
 * the air. Lengths are in card widths.
 */
export function flightOf(index: number, moved: number, count: number) {
  const part = Math.max(0, Math.min(1, moved - index));
  const smooth = ease(part);
  const air = Math.sin(part * Math.PI);
  // On the left the first card is on top. On the right it is at the bottom.
  const layer = (1 - smooth) * (count - 1 - index) + smooth * index;
  return { x: smooth * 2 - 1, air, part: smooth, layer };
}

/** Two piles, and cards that fly from one to the other. */
export function createTossStage(root: HTMLElement, first: TossOptions, still: boolean): TossStage {
  let options = first;
  let goal = 0;
  let told = 0;
  let way = 1;
  let waited = 0;
  let isOver = false;
  const move: Swinging = { at: 0, speed: 0 };
  let drag: { x: number; from: number; moved: boolean } | null = null;
  const within = (value: number) => Math.max(0, Math.min(options.count, value));

  function aim(next: number) {
    goal = within(next);
    const whole = Math.round(goal);
    if (whole !== told) {
      told = whole;
      options.onMoved(whole);
    }
    loop.wake();
  }

  function paint(seconds: number): boolean {
    let moving = still
      ? (Object.assign(move, { at: goal, speed: 0 }), false)
      : swing(move, goal, seconds, { stiff: drag ? 260 : 42, calm: drag ? 32 : 12 });
    const plays = options.playing && !still && !isOver && !drag;
    if (plays) {
      waited += seconds;
      if (waited > PAUSE) {
        waited = 0;
        if (goal >= options.count) way = -1;
        if (goal <= 0) way = 1;
        aim(goal + way);
      }
      moving = true;
    }
    root.querySelectorAll<HTMLElement>('[data-card]').forEach((card, index) => {
      const { x, air, part, layer } = flightOf(index, move.at, options.count);
      const wide = card.offsetWidth;
      const away = Math.min(1.25, root.clientWidth / wide / 2 - 0.66);
      // The numbers stand below the piles.
      if (index === 0) root.style.setProperty('--away', `${away * wide}px`);
      // In a pile it lies on its back. In the air it stands up and shows its picture.
      const lie = 58 * (1 - air);
      const spin = part * 360 * options.flips;
      const skew = ((index * 37) % 11) - 5;
      card.style.transform =
        `translate3d(${x * away * wide}px, ${-air * options.height * wide}px, ${air * 60}px) ` +
        `rotateX(${lie}deg) rotateZ(${(-30 + skew) * (1 - air)}deg) translateZ(${layer * wide * 0.034 * (1 - air)}px) ` +
        `rotateY(${spin}deg)`;
      card.style.setProperty('--air', air.toFixed(3));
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
      if (event.button === 0) drag = { x: event.clientX, from: goal, moved: false };
    },
    { signal },
  );
  root.addEventListener(
    'pointermove',
    (event) => {
      isOver = event.pointerType === 'mouse';
      if (!drag) return;
      const moved = event.clientX - drag.x;
      if (!drag.moved && Math.abs(moved) < DRAG) return;
      if (!drag.moved) capturePointer(root, event.pointerId);
      drag.moved = true;
      // The whole width moves all of them.
      aim(drag.from + (moved / root.clientWidth) * options.count * 1.3);
    },
    { signal },
  );
  const letGo = (event: PointerEvent) => {
    if (!drag) return;
    const box = root.getBoundingClientRect();
    const isLeft = event.clientX < box.left + box.width / 2;
    // A click takes one card from the pile that was clicked.
    aim(drag.moved ? Math.round(goal) : Math.round(goal) + (isLeft ? 1 : -1));
    drag = null;
  };
  root.addEventListener('pointerup', letGo, { signal });
  root.addEventListener(
    'pointercancel',
    () => {
      drag = null;
      aim(Math.round(goal));
    },
    { signal },
  );
  root.addEventListener(
    'pointerleave',
    () => {
      isOver = false;
      loop.wake();
    },
    { signal },
  );

  return {
    change(next) {
      options = next;
      if (goal > next.count) goal = next.count;
      loop.wake();
    },
    goTo: aim,
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
