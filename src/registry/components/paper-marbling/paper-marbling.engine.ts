import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { comb, newDrop, refine, spread, type Drop } from './paper-marbling.motion';

export interface MarblingSettings {
  colors: readonly string[];
  size: number;
  comb: number;
}

const MOST_DROPS = 110;
/** Seconds of holding until the next color begins. */
const RING = 0.32;
const FLOW = 5;

export function createPaperMarbling({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<MarblingSettings>) {
  let settings = first;
  let drops: Drop[] = [];
  let next = 0;
  /** Paint that is still flowing in, as the square of a radius. */
  let flows: (Spot & { left: number })[] = [];
  let hand: Spot | null = null;
  let strokes: [Spot, Spot][] = [];
  let press: (Spot & { id: number; time: number }) | null = null;

  function pour(place: Spot, radius: number) {
    // The first color comes last, so that it is seen the most.
    drops.push(newDrop(place, next));
    next += 1;
    flows.push({ ...place, left: (radius * settings.size) ** 2 });
    if (drops.length > MOST_DROPS) drops.shift();
  }

  /** A first picture: rings of paint, and a comb that went through them. */
  function begin(width: number, height: number) {
    drops = [];
    flows = [];
    const unit = Math.sqrt(width * height);
    const spots = [
      [0.1, 0.14],
      [0.37, 0.12],
      [0.63, 0.12],
      [0.9, 0.14],
      [0.02, 0.5],
      [0.24, 0.5],
      [0.5, 0.5],
      [0.76, 0.5],
      [0.98, 0.5],
      [0.1, 0.86],
      [0.37, 0.88],
      [0.63, 0.88],
      [0.9, 0.86],
    ] as const;
    for (let ring = 0; ring < 5; ring += 1) {
      for (const [x, y] of spots) {
        const place = { x: width * x, y: height * y };
        drops.push(newDrop(place, next));
        next += 1;
        spread(drops, place, (unit * 0.062 * settings.size) ** 2);
        for (const drop of drops) refine(drop);
      }
      next += 1;
    }
    const teeth = 13;
    for (let tooth = 0; tooth < teeth; tooth += 1) {
      const x = (width * (tooth + 0.5)) / teeth;
      const way = tooth % 2 === 0 ? 1 : -1;
      for (let step = 0; step < 12; step += 1) {
        const y = way > 0 ? step / 12 : 1 - step / 12;
        const from = { x, y: height * y };
        const to = { x, y: height * (y + way / 12) };
        comb(drops, from, to, width / teeth / 2.4, 0.42);
        for (const drop of drops) refine(drop);
      }
    }
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && begin(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      if (press) {
        press.time += seconds;
        if (press.time > RING) {
          press.time = 0;
          pour(press, 30);
          playSound('tick');
        }
      }
      for (const flow of flows) {
        const area = flow.left < 4 ? flow.left : flow.left * (1 - Math.exp(-seconds * FLOW));
        spread(drops, flow, area);
        flow.left -= area;
      }
      const changed = flows.length + strokes.length > 0;
      flows = flows.filter(({ left }) => left > 0);
      for (const [from, to] of strokes) comb(drops, from, to, 34, 0.62 * settings.comb);
      strokes = [];
      if (changed) for (const drop of drops) refine(drop);

      pen.clearRect(0, 0, size.width, size.height);
      pen.lineJoin = 'round';
      for (const { color, edge } of drops) {
        pen.fillStyle = settings.colors[color % settings.colors.length] ?? '#e2553d';
        pen.beginPath();
        for (const { x, y } of edge) pen.lineTo(x, y);
        pen.closePath();
        pen.fill();
      }
      return flows.length > 0 || press !== null;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  host.addEventListener(
    'pointermove',
    (event) => {
      const place = stage.placeOf(event);
      if (hand && settings.comb > 0) strokes.push([hand, place]);
      hand = place;
      if (press && Math.hypot(place.x - press.x, place.y - press.y) > 8) press = null;
      stage.wake();
    },
    { signal, passive: true },
  );
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      const place = stage.placeOf(event);
      hand = place;
      pour(place, 46);
      // With less motion a press gives one drop and no growing rings.
      if (!still) press = { ...place, id: event.pointerId, time: 0 };
      playSound('drop');
      stage.wake();
    },
    { signal, passive: true },
  );
  const release = () => {
    press = null;
  };
  const leave = () => {
    hand = null;
  };
  window.addEventListener('pointerup', release, { signal });
  window.addEventListener('pointercancel', release, { signal });
  host.addEventListener('pointerleave', leave, { signal });
  host.addEventListener('pointercancel', leave, { signal });

  return {
    change(changed: MarblingSettings) {
      const same = changed.size === settings.size;
      settings = changed;
      if (!same && stage.size.width > 0) begin(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
