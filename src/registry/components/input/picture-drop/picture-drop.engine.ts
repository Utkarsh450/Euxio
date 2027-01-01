import { createPaintLoop } from '@/registry/core/canvas';
import type { Scene } from './picture-drop.arrivals';
import { cover } from './picture-drop.file';
import { arrivals, lasts } from './picture-drop.list';
import type { ArrivalName } from './picture-drop.types';

/** Pixels of the page that the canvas reaches past the box. The same as in the styles. */
const MARGIN = 72;

/** A picture leaves faster than it comes. */
const LEAVES = 1.7;
/** It is over after so many times its length, even if the machine is slow or nobody sees it. */
const PATIENCE = 1.3;

interface Run {
  image: HTMLImageElement;
  arrival: ArrivalName;
  /** From 0 to 1 in both directions, where it was dropped. */
  at: { x: number; y: number };
  leaving: boolean;
  onDone: () => void;
}

export type ArrivalEngine = NonNullable<ReturnType<typeof createArrivalEngine>>;

/** Draws a picture on its way in or out. Null where there is no canvas. */
export function createArrivalEngine(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const picture = document.createElement('canvas');
  /** What was half way there when the next picture came. */
  const before = document.createElement('canvas');
  let run: Run | null = null;
  let scene: Scene | null = null;
  let passed = 0;
  let covered = false;
  let limit: ReturnType<typeof setTimeout> | undefined;

  function measure({ image, at }: Run) {
    const sharp = Math.min(2, window.devicePixelRatio);
    const margin = Math.round(MARGIN * sharp);
    const width = Math.max(1, Math.round(canvas.clientWidth * sharp) - margin * 2);
    const height = Math.max(1, Math.round(canvas.clientHeight * sharp) - margin * 2);
    Object.assign(canvas, { width: width + margin * 2, height: height + margin * 2 });
    Object.assign(picture, { width, height });
    const box = canvas.previousElementSibling;
    const radius = box ? Number.parseFloat(getComputedStyle(box).borderTopLeftRadius) * sharp : 0;
    const part = cover(image.naturalWidth, image.naturalHeight, width, height);
    picture
      .getContext('2d')
      ?.drawImage(image, part.x, part.y, part.width, part.height, 0, 0, width, height);
    const [x, y] = [at.x * width, at.y * height];
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    scene = { ctx: ctx!, picture, width, height, x, y, reach, margin, radius: radius || 0, sharp };
  }

  /** Draws from the corner of the box, and inside of its round edge unless it is `free`. */
  function inBox(draw: () => void, free = false) {
    if (!ctx || !scene) return;
    ctx.save();
    ctx.translate(scene.margin, scene.margin);
    if (!free) {
      ctx.beginPath();
      ctx.roundRect(0, 0, scene.width, scene.height, scene.radius);
      ctx.clip();
    }
    draw();
    ctx.restore();
  }

  function paint(seconds: number): boolean {
    if (!run || !scene || !ctx) return false;
    passed += (seconds / lasts[run.arrival]) * (run.leaving ? LEAVES : 1);
    const part = Math.min(1, passed);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (covered) ctx.drawImage(before, 0, 0);
    inBox(
      () => {
        if (!run || !scene) return;
        if (part < 1) arrivals[run.arrival](scene, run.leaving ? 1 - part : part);
        else if (!run.leaving) ctx.drawImage(picture, 0, 0);
      },
      part < 1 && run.arrival === 'pixels',
    );
    if (part < 1) return true;
    const { onDone } = run;
    run = null;
    clearTimeout(limit);
    onDone();
    return false;
  }
  const loop = createPaintLoop(canvas, paint);

  return {
    play(next: Run) {
      covered = run !== null && !next.leaving;
      if (covered) {
        Object.assign(before, { width: canvas.width, height: canvas.height });
        before.getContext('2d')?.drawImage(canvas, 0, 0);
      }
      run = next;
      passed = 0;
      measure(next);
      // Filled at once: a new size empties the canvas.
      if (covered) ctx.drawImage(before, 0, 0);
      else if (next.leaving) inBox(() => ctx.drawImage(picture, 0, 0));
      loop.wake();
      clearTimeout(limit);
      const length = lasts[next.arrival] / (next.leaving ? LEAVES : 1);
      limit = setTimeout(
        () => {
          passed = 1;
          paint(0);
        },
        length * PATIENCE * 1000,
      );
    },
    /** The normal picture is on the page now. */
    clear() {
      if (!run) ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    destroy() {
      clearTimeout(limit);
      loop.destroy();
    },
  };
}
