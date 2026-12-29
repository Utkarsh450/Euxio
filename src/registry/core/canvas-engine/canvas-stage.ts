import { createPaintLoop } from '@/registry/core/canvas';

export interface Spot {
  x: number;
  y: number;
}

interface StageOptions {
  /** Draws everything. Gets the seconds since the last frame, and returns whether there is more to do. */
  paint: (seconds: number) => boolean;
  /** The size changed. A picture is painted right after it. */
  resized?: () => void;
}

export interface CanvasStage {
  pen: CanvasRenderingContext2D;
  /** In CSS pixels. */
  size: { width: number; height: number };
  /** The text color of the page. */
  ink: () => string;
  wake: () => void;
  /** Where in the element a pointer is, also when the element is scaled. */
  placeOf: (event: PointerEvent) => Spot;
  /** For your own listeners. It ends with the stage. */
  signal: AbortSignal;
  destroy: () => void;
}

/** A sharp canvas that follows the size and the theme of `host`. Null when it cannot be drawn on. */
export function createCanvasStage(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  { paint, resized }: StageOptions,
): CanvasStage | null {
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const size = { width: 0, height: 0 };
  let ink = getComputedStyle(canvas).color;
  const ready = () => size.width > 0 && size.height > 0;
  const loop = createPaintLoop(host, (seconds) => ready() && paint(seconds));

  let laid = '';
  const sizes = new ResizeObserver(() => {
    size.width = host.clientWidth;
    size.height = host.clientHeight;
    if (!ready()) return;
    const pixel = Math.min(2, window.devicePixelRatio);
    // A change of less than a pixel is reported too. Starting over for it would show as a jump.
    const now = [size.width, size.height, pixel].join();
    if (now === laid) return;
    laid = now;
    canvas.width = Math.round(size.width * pixel);
    canvas.height = Math.round(size.height * pixel);
    pen.setTransform(pixel, 0, 0, pixel, 0, 0);
    resized?.();
    // Changing the size empties the canvas, so it is filled again before anyone sees it.
    paint(0);
    loop.wake();
  });
  sizes.observe(host);

  const events = new AbortController();
  canvas.addEventListener(
    'transitionend',
    () => {
      ink = getComputedStyle(canvas).color;
      if (ready()) paint(0);
      loop.wake();
    },
    { signal: events.signal },
  );

  return {
    pen,
    size,
    ink: () => ink,
    wake: loop.wake,
    placeOf(event) {
      const box = host.getBoundingClientRect();
      const scale = size.width / (box.width || 1);
      return { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
    },
    signal: events.signal,
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
