import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import type { Stone } from './two-factor.layout';

/** Seconds from the QR code to the boxes. */
const LASTS = 0.85;
const WAIT = 0.4;
const DARK = 24;
const LIGHT = 150;

export interface StonesSettings {
  size: number;
  stones: readonly Stone[];
  /** Whether they lie in the boxes. */
  folded: boolean;
}

const smooth = (part: number) => part * part * (3 - 2 * part);

/** The squares of a QR code that fly into the boxes and back. It can turn around half way. */
export function createStones({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<StonesSettings>) {
  let settings = first;
  let part = Number(first.folded);
  const stage = createCanvasStage(host, canvas, {
    paint(seconds) {
      const goal = Number(settings.folded);
      const step = still ? 1 : seconds / LASTS;
      part = goal > part ? Math.min(goal, part + step) : Math.max(goal, part - step);
      draw();
      return part !== goal;
    },
  });
  if (!stage) return null;
  const { pen, size: area } = stage;

  function draw() {
    pen.clearRect(0, 0, area.width, area.height);
    if (part === 1) return;
    // The real boxes take over at the end.
    pen.globalAlpha = Math.min(1, (1 - part) / 0.16);
    const { size, stones } = settings;
    for (const { from, to, delay } of stones) {
      const own = Math.min(1, Math.max(0, (part - delay * WAIT) / (1 - WAIT)));
      const come = smooth(own);
      const tone = Math.round(DARK + (LIGHT - DARK) * come);
      pen.fillStyle = `rgb(${tone} ${tone} ${tone})`;
      const x = from.x + (to.x - from.x) * come;
      // A small hop on the way.
      const y = from.y + (to.y - from.y) * come - Math.sin(own * Math.PI) * 14;
      const wide = size + 0.4;
      // At rest whole squares, because a scanner reads those best.
      if (own === 0) pen.fillRect(x, y, wide, wide);
      else {
        pen.beginPath();
        pen.roundRect(x, y, wide, wide, size * 0.35 * come);
        pen.fill();
      }
    }
    pen.globalAlpha = 1;
  }

  return {
    change(next: StonesSettings) {
      settings = next;
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
