import { createPaintLoop } from '@/registry/core/canvas';
import { playSound } from '@/registry/core/sound';
import {
  burst,
  findHomes,
  mixPairs,
  moveGrains,
  pourGrains,
  type Grains,
  type Push,
} from './sand-text.grains';

export interface SandSettings {
  text: string;
  colors: readonly string[] | undefined;
  reach: number;
  most: number;
}

const SHARPEST = 2;

/** Draws the text as sand on `canvas`, which is larger than the text on every side. */
export function createSand(canvas: HTMLCanvasElement, words: HTMLElement, first: SandSettings) {
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen) return null;
  let settings = first;
  let grains: Grains | null = null;
  let size = 1;
  let ink = '';
  let push: Push | null = null;

  /** Writes the text once, invisible to people, and reads where it is. */
  function pour(keep: boolean) {
    if (!pen) return;
    const pixel = Math.min(SHARPEST, window.devicePixelRatio);
    const width = Math.round(canvas.offsetWidth * pixel);
    const height = Math.round(canvas.offsetHeight * pixel);
    if (width === 0 || height === 0) return;
    canvas.width = width;
    canvas.height = height;
    const look = getComputedStyle(words);
    ink = getComputedStyle(canvas).color;
    pen.setTransform(pixel, 0, 0, pixel, 0, 0);
    pen.font = `${look.fontStyle} ${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
    pen.letterSpacing = look.letterSpacing === 'normal' ? '0px' : look.letterSpacing;
    pen.fillStyle = '#000';
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText('x');
    const x = (canvas.offsetWidth - words.offsetWidth) / 2;
    pen.fillText(settings.text, x, (canvas.offsetHeight + up - down) / 2);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    const found = findHomes(
      pen.getImageData(0, 0, width, height).data,
      width,
      height,
      settings.most,
    );
    size = found.size;
    const start = (value: number, at: number) =>
      value + (Math.random() - 0.5) * (at % 2 === 0 ? height * 1.6 : height * 0.9);
    grains = pourGrains(mixPairs(found.homes, Math.random), keep ? grains : null, start);
    draw();
    loop.wake();
  }

  function draw() {
    if (!pen || !grains) return;
    const { count, home, place } = grains;
    const colors = settings.colors?.length ? settings.colors : [ink];
    pen.clearRect(0, 0, canvas.width, canvas.height);
    for (const [turn, color] of colors.entries()) {
      pen.fillStyle = color;
      for (let grain = 0; grain < count; grain += 1) {
        const at = grain * 2;
        if (colors.length > 1) {
          // Neighbors mix a little, so one color runs into the next.
          const across = ((home[at] ?? 0) / canvas.width) * colors.length + ((grain % 7) - 3) / 9;
          if (Math.max(0, Math.min(colors.length - 1, Math.floor(across))) !== turn) continue;
        }
        pen.fillRect(place[at] ?? 0, place[at + 1] ?? 0, size, size);
      }
    }
  }

  const loop = createPaintLoop(canvas, (seconds) => {
    if (!grains) return false;
    const moving = moveGrains(grains, seconds, push);
    draw();
    return moving || push !== null;
  });

  const events = new AbortController();
  const { signal } = events;
  /** The push at this place, or nothing when it is too far from the words. */
  function pushAt(event: PointerEvent, pull: boolean): Push | null {
    const box = canvas.getBoundingClientRect();
    const scale = canvas.width / (box.width || 1);
    const x = (event.clientX - box.left) * scale;
    const y = (event.clientY - box.top) * scale;
    const reach = settings.reach * (canvas.width / Math.max(1, canvas.offsetWidth));
    const near = x > -reach && y > -reach && x < canvas.width + reach && y < canvas.height + reach;
    return near ? { x, y, reach, pull } : null;
  }
  window.addEventListener(
    'pointermove',
    (event) => {
      const next = pushAt(event, push?.pull ?? false);
      if (!next && !push) return;
      push = next;
      loop.wake();
    },
    { signal, passive: true },
  );
  window.addEventListener(
    'pointerdown',
    (event) => {
      const control = event.target instanceof Element && event.target.closest('a, button, input');
      if (event.button !== 0 || control) return;
      push = pushAt(event, true);
      if (push) loop.wake();
    },
    { signal, passive: true },
  );
  const release = () => {
    push = null;
    loop.wake();
  };
  window.addEventListener(
    'pointerup',
    (event) => {
      if (push?.pull && grains) {
        burst(grains, push, Math.random);
        playSound('pop');
      }
      // A finger that lifts no longer pushes. A mouse is still there.
      push = push && event.pointerType === 'mouse' ? { ...push, pull: false } : null;
      loop.wake();
    },
    { signal },
  );
  window.addEventListener('pointercancel', release, { signal });
  document.documentElement.addEventListener('pointerleave', release, { signal });
  // The canvas has a short transition on its color, so it reports when the theme changes.
  canvas.addEventListener(
    'transitionend',
    () => {
      ink = getComputedStyle(canvas).color;
      draw();
    },
    { signal },
  );

  const sizes = new ResizeObserver(() => pour(true));
  sizes.observe(canvas);
  // A web font that arrives late changes the shapes, often without changing the size.
  void document.fonts.ready.then(() => {
    if (!signal.aborted) pour(true);
  });

  return {
    change(next: SandSettings) {
      settings = next;
      pour(true);
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
