import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { createPace } from './shader.pace';
import { createShaderPicture } from './shader.picture';
import { createShaderPointer } from './shader.pointer';
import { createProgram, type ShaderProgram } from './shader.program';
import type { ShaderSettings } from './shader.types';

/** More pixels than this cost a lot, and soft shapes look the same. */
const SHARPEST = 1.5;
/** People do notice it in a photo. */
const SHARPEST_PICTURE = 2;
/** The moment shown to people who prefer less motion. */
const STILL_AT = 24;

interface EngineOptions {
  fragment: string;
  settings: ShaderSettings;
  /** Draws one picture and does not follow the pointer. */
  still: boolean;
  /** The picture is on the canvas now. */
  onPicture?: (() => void) | undefined;
}

export interface ShaderEngine {
  change: (settings: ShaderSettings) => void;
  destroy: () => void;
}

/** Draws a fragment shader behind the content of `host`. Null when WebGL is not available. */
export function createShaderEngine(host: HTMLElement, options: EngineOptions): ShaderEngine | null {
  const { fragment, still } = options;
  let { settings } = options;
  // A canvas of its own for each engine, because a context that was given back cannot be used again.
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className =
    'pointer-events-none absolute inset-0 -z-1 size-full transition-[color] duration-75';
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  let program: ShaderProgram | null = gl && createProgram(gl, fragment);
  if (!gl || !program) return null;
  host.prepend(canvas);

  const pace = createPace();
  let share = 1;
  let time = STILL_AT;
  let ink: readonly number[] = rgbOf(getComputedStyle(canvas).color);

  function resize() {
    const pixel =
      Math.min(settings.picture ? SHARPEST_PICTURE : SHARPEST, window.devicePixelRatio) * share;
    canvas.width = Math.max(1, Math.round(host.clientWidth * pixel));
    canvas.height = Math.max(1, Math.round(host.clientHeight * pixel));
  }

  function paint(seconds: number): boolean {
    if (!gl || !program || gl.isContextLost()) return false;
    const wanted = still ? 1 : pace.next(seconds);
    if (wanted !== share) {
      share = wanted;
      resize();
    }
    time += seconds * settings.speed;
    const active = !still && pointer.step(seconds);
    const { now } = pointer;

    gl.viewport(0, 0, canvas.width, canvas.height);
    program.pair('uSize', canvas.width, canvas.height);
    program.number('uPixel', canvas.width / Math.max(1, host.clientWidth));
    program.number('uTime', still ? STILL_AT : time);
    program.pair('uPointer', now.x, now.y);
    program.number('uPresence', now.presence);
    program.number('uPress', now.press);
    program.number('uRush', now.rush);
    program.pair('uDrag', now.dragX, now.dragY);
    program.taps('uTaps', pointer.taps);
    program.number('uPictureShape', picture.shape());
    program.colors('uInk', ink);
    program.colors('uColors', settings.colors.flatMap(rgbOf));
    for (const [name, value] of Object.entries(settings.values)) {
      program.number(name, typeof value === 'function' ? value() : value);
    }
    program.draw();
    return !still && (settings.speed > 0 || active);
  }

  const loop = createPaintLoop(host, (seconds) => {
    // Only now it is on the screen, so pictures further down the page wait.
    picture.load(settings.picture);
    return paint(seconds);
  });
  const events = new AbortController();
  const { signal } = events;
  // Nothing is followed for people who prefer less motion, so nothing moves.
  const pointer = createShaderPointer(
    host,
    () => loop.wake(),
    still ? AbortSignal.abort() : signal,
  );
  pointer.setTrail(settings.trail ?? false);
  const picture = createShaderPicture(gl, () => {
    paint(0);
    options.onPicture?.();
    loop.wake();
  });
  const sizes = new ResizeObserver(() => {
    resize();
    // Changing the size empties the canvas, so it is filled again before anyone sees it.
    paint(0);
    loop.wake();
  });
  sizes.observe(host);

  // The canvas has a short transition on its color, so it reports when the theme changes.
  canvas.addEventListener(
    'transitionend',
    () => {
      ink = rgbOf(getComputedStyle(canvas).color);
      loop.wake();
    },
    { signal },
  );
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal });
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      program = createProgram(gl, fragment);
      picture.upload();
      loop.wake();
    },
    { signal },
  );

  return {
    change(next) {
      settings = next;
      pointer.setTrail(next.trail ?? false);
      loop.wake();
    },
    destroy() {
      events.abort();
      picture.forget();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      // Browsers allow only a few contexts at a time.
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
