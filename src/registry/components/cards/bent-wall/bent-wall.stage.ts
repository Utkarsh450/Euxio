import { createPaintLoop } from '@/registry/core/canvas';
import { capturePointer, rubberBand } from '@/registry/core/pointer';
import { swing, type Stage } from '@/registry/core/stage-loop';
import { bendAt, placeOf, reachOf, within, type Place, type Size } from './bent-wall.geometry';

export interface WallOptions {
  count: number;
  columns: number;
  gap: number;
  bend: number;
  /** The tile in front. -1 for none. */
  open: number;
}

export interface WallStage extends Stage<WallOptions> {
  /** Walks to a tile, for the keyboard. */
  show: (index: number) => void;
  /** True when a click is only the end of a drag. */
  wasDragged: () => boolean;
}

/** Pixels until a press becomes a drag. */
const DRAG = 6;
/** How long a flick goes on, in seconds of its speed. */
const FLICK = 0.24;
const PULL = 70;
const glide = { stiff: 95, calm: 19.5 };

/** Past the last tile the wall gives way less and less. */
const pulled = (value: number, limit: number) => {
  const inside = within(value, limit);
  return inside + rubberBand(value - inside, PULL);
};

/** Places the tiles around the viewer, and moves the view along them. */
export function createWallStage(root: HTMLElement, first: WallOptions, still: boolean): WallStage {
  let tiles: HTMLElement[] = [];
  let options = first;
  let view: Size = { width: 1, height: 1 };
  let tile: Size = { width: 1, height: 1 };
  let places: Place[] = [];
  let reach: Place = { x: 0, y: 0 };
  const x = { at: 0, speed: 0 };
  const y = { at: 0, speed: 0 };
  const zoom = { at: 1, speed: 0 };
  /** 1 when a tile is in front, and the wall behind it is flat and dim. */
  const front = { at: 0, speed: 0 };
  const goal: Place = { x: 0, y: 0 };
  let drag: { x: number; y: number; from: Place; moved: boolean; time: number } | null = null;
  let dragged = false;

  function measure() {
    tiles = [...root.querySelectorAll<HTMLElement>('[data-tile]')];
    view = { width: root.clientWidth || 1, height: root.clientHeight || 1 };
    tile = { width: tiles[0]?.offsetWidth || 1, height: tiles[0]?.offsetHeight || 1 };
    places = tiles.map((_, index) => placeOf(index, options, tile));
    reach = reachOf(places, tile, view);
  }
  function move(part: typeof x, to: number, seconds: number, feel = glide): boolean {
    if (!still) return swing(part, to, seconds, feel);
    part.at = to;
    part.speed = 0;
    return false;
  }

  /** Turns to a place, as far as the wall goes. */
  function face(place: Place) {
    goal.x = within(place.x, reach.x);
    goal.y = within(place.y, reach.y);
  }

  function paint(seconds: number): boolean {
    const open = places[options.open];
    const close = open
      ? Math.min(1.7, (view.width * 0.88) / tile.width, (view.height * 0.8) / tile.height)
      : 1;
    let moving = false;
    if (!drag?.moved) {
      moving = move(x, open?.x ?? goal.x, seconds) || moving;
      moving = move(y, open?.y ?? goal.y, seconds) || moving;
    }
    moving = move(zoom, close, seconds, { stiff: 150, calm: 24 }) || moving;
    moving = move(front, open ? 1 : 0, seconds, { stiff: 150, calm: 24 }) || moving;

    tiles.forEach((element, index) => {
      const place = places[index];
      if (!place) return;
      const across = (place.x - x.at) * zoom.at;
      const down = (place.y - y.at) * zoom.at;
      const { turnX, turnY, deep } = bendAt(
        across / (view.width / 2),
        down / (view.height / 2),
        options.bend * (1 - front.at),
      );
      element.style.transform = `translate(-50%, -50%) translate3d(${across}px, ${down}px, ${deep}px) rotateX(${turnX}deg) rotateY(${turnY}deg) scale(${zoom.at})`;
      element.style.opacity = index === options.open ? '1' : String(1 - front.at * 0.72);
    });
    return moving;
  }

  const loop = createPaintLoop(root, paint);
  const sizes = new ResizeObserver(() => {
    measure();
    loop.wake();
  });
  sizes.observe(root);
  measure();

  const events = new AbortController();
  const { signal } = events;
  root.addEventListener(
    'pointerdown',
    (event) => {
      dragged = false;
      if (event.button !== 0 || options.open >= 0) return;
      drag = {
        x: event.clientX,
        y: event.clientY,
        from: { x: x.at, y: y.at },
        moved: false,
        time: event.timeStamp,
      };
    },
    { signal },
  );
  root.addEventListener(
    'pointermove',
    (event) => {
      if (!drag) return;
      const [right, down] = [event.clientX - drag.x, event.clientY - drag.y];
      if (!drag.moved) {
        if (Math.hypot(right, down) < DRAG) return;
        capturePointer(root, event.pointerId);
        drag.moved = true;
        dragged = true;
      }
      const seconds = Math.max(0.004, (event.timeStamp - drag.time) / 1000);
      const next = {
        x: pulled(drag.from.x - right, reach.x),
        y: pulled(drag.from.y - down, reach.y),
      };
      // Half of the speed before, because a single step of a hand is uneven.
      x.speed = (x.speed + (next.x - x.at) / seconds) / 2;
      y.speed = (y.speed + (next.y - y.at) / seconds) / 2;
      x.at = next.x;
      y.at = next.y;
      drag.time = event.timeStamp;
      loop.wake();
    },
    { signal },
  );
  const letGo = (event: PointerEvent) => {
    if (drag?.moved) {
      // A hand that rested before it let go throws nothing.
      if (event.timeStamp - drag.time > 80) {
        x.speed = 0;
        y.speed = 0;
      }
      goal.x = within(x.at + x.speed * FLICK, reach.x);
      goal.y = within(y.at + y.speed * FLICK, reach.y);
      loop.wake();
    }
    drag = null;
  };
  root.addEventListener('pointerup', letGo, { signal });
  root.addEventListener('pointercancel', letGo, { signal });

  return {
    change(next) {
      const was = places[options.open];
      // Closing leaves you in front of the tile you came from.
      if (was && next.open < 0) face(was);
      options = next;
      if (next.open >= 0) drag = null;
      measure();
      loop.wake();
    },
    show(index) {
      const place = places[index];
      if (!place) return;
      face(place);
      loop.wake();
    },
    wasDragged: () => dragged,
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
