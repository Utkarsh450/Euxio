import { rgbOf, type Rgb } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { allLie, fall, rise, standUp, tip, type Domino } from './domino-ring.motion';
import { paintBlock, paintShadow, type Block } from './domino-ring.paint';
import { FLAT, ringOf, TALL, type Place } from './domino-ring.shape';

export interface DominoSettings {
  colors: readonly string[];
  count: number;
  waves: number;
  speed: number;
}

/** A physics step. Smaller than a frame, because a wave passes several dominoes in one. */
const STEP = 1 / 240;

/** The color at a place on the ring. The last one blends back into the first. */
function colorAt(colors: readonly string[], part: number): Rgb {
  const at = part * colors.length;
  const from = rgbOf(colors[Math.floor(at) % colors.length] ?? '#888');
  const to = rgbOf(colors[(Math.floor(at) + 1) % colors.length] ?? '#888');
  const mix = at % 1;
  const blend = (channel: 0 | 1 | 2) => from[channel] + (to[channel] - from[channel]) * mix;
  return [blend(0), blend(1), blend(2)];
}

export function createDominoRing({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<DominoSettings>) {
  let settings = first;
  let places: Place[] = [];
  let order: number[] = [];
  let paints: Rgb[] = [];
  let ring: Domino[] = [];
  let block: Block = { wide: 0, tall: 0, thick: 0 };
  let start = 0;
  let late = 0;
  let hand: Spot | null = null;

  function lay(size: { width: number; height: number }) {
    places = ringOf(size, settings.count, settings.waves);
    ring = standUp(settings.count);
    const [one, two] = [places[0], places[1]];
    const gap = one && two ? Math.hypot(two.x - one.x, two.z - one.z) : 20;
    const tall = Math.min(gap * 2.25, size.height * 0.17);
    block = { tall, wide: tall * 0.56, thick: Math.min(gap * 0.42, tall * 0.2) };
    // What is further away is painted first.
    order = places.map((_, at) => at).toSorted((left, right) => places[left]!.z - places[right]!.z);
    dye();
  }
  function dye() {
    paints = places.map((_, at) => colorAt(settings.colors, at / places.length));
  }
  const middleOf = ({ width, height }: { width: number; height: number }) => ({
    x: width / 2,
    y: height / 2 + (block.tall * TALL) / 2,
  });

  /** The domino nearest to a point on the screen, and how far it is. */
  function nearest(spot: Spot) {
    const middle = middleOf(stage!.size);
    let found = 0;
    let least = Infinity;
    for (const [at, { x, z }] of places.entries()) {
      const far = Math.hypot(
        spot.x - middle.x - x,
        spot.y - middle.y - z * FLAT + (block.tall * TALL) / 2,
      );
      if (far < least) {
        least = far;
        found = at;
      }
    }
    return { at: found, far: least };
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && lay(stage.size),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      let moving = false;
      late += seconds * settings.speed;
      while (late >= STEP) {
        late -= STEP;
        moving = fall(ring, STEP, (at) => {
          if (at % 4 === 0) playSound('tick');
        });
      }
      if (allLie(ring)) {
        rise(ring, start);
        moving = true;
      }
      const night = rgbOf(ink())[1] > 0.5;
      const middle = middleOf(size);
      pen.clearRect(0, 0, size.width, size.height);
      pen.lineJoin = 'round';
      pen.lineWidth = Math.max(0.8, block.thick * 0.16);
      pen.fillStyle = night ? 'rgb(0 0 0 / 0.4)' : 'rgb(30 34 60 / 0.1)';
      for (const at of order) paintShadow(pen, middle, places[at]!, block, ring[at]!.angle);
      for (const at of order) {
        paintBlock(pen, middle, places[at]!, block, ring[at]!.angle, paints[at]!);
      }
      return moving || ring.some(({ way }) => way !== 0);
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        const spot = stage.placeOf(event);
        const push = hand ? Math.hypot(spot.x - hand.x, spot.y - hand.y) : 0;
        const from = hand ?? spot;
        hand = spot;
        const { at, far } = nearest(spot);
        const one = ring[at];
        const place = places[at];
        if (!one || !place || one.way !== 0 || push < 1 || far > block.tall * 0.75) return;
        // Brushing past only makes it wobble, in the direction of the hand.
        const along = (spot.x - from.x) * place.alongX + (spot.y - from.y) * place.alongZ;
        one.speed += Math.max(-1, Math.min(1, along * 0.12)) * 1.5;
        one.speed = Math.max(-2.6, Math.min(2.6, one.speed));
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'click',
      (event) => {
        const box = host.getBoundingClientRect();
        const scale = stage.size.width / (box.width || 1);
        const { at } = nearest({
          x: (event.clientX - box.left) * scale,
          y: (event.clientY - box.top) * scale,
        });
        if (!tip(ring, at)) return;
        start = at;
        playSound('drop');
        stage.wake();
      },
      { signal },
    );
    host.addEventListener(
      'pointerleave',
      () => {
        hand = null;
      },
      { signal },
    );
  }

  return {
    change(changed: DominoSettings) {
      const same = changed.count === settings.count && changed.waves === settings.waves;
      settings = changed;
      if (stage.size.width > 0) {
        if (same) dye();
        else lay(stage.size);
      }
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
