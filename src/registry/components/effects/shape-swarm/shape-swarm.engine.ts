import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { createCrowd } from './shape-swarm.crowd';
import { createPoints } from './shape-swarm.points';
import { layOut, luck } from './shape-swarm.shapes';
import type { SwarmShape } from './shape-swarm.types';

export interface SwarmSettings {
  shape: SwarmShape;
  colors: readonly string[];
  count: number;
  grain: number;
}

const near = (now: number, goal: number, seconds: number, rate: number) =>
  now + (goal - now) * (1 - Math.exp(-seconds * rate));

/** Turns around the upright line first, and then leans toward you. */
function turnOf(yaw: number, lean: number): Float32Array {
  const [s, c, t, k] = [Math.sin(yaw), Math.cos(yaw), Math.sin(lean), Math.cos(lean)];
  return new Float32Array([c, t * s, -k * s, 0, k, t, s, -t * c, k * c]);
}

const nothing = { change: () => undefined, destroy: () => undefined };

export function createShapeSwarm(host: HTMLElement, first: SwarmSettings, still: boolean) {
  let settings = first;
  // A canvas of its own for each start, because a context that was given back cannot be used again.
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className =
    'pointer-events-none absolute inset-0 size-full transition-[color] duration-75';
  const context = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!context) return nothing;
  const gl = context;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;

  let crowd = createCrowd(0, new Float32Array());
  let points: ReturnType<typeof createPoints> = null;
  let ink = getComputedStyle(canvas).color;
  let [yaw, spin, time] = [-0.5, 0.32, 0];
  const finger = { x: 0, y: 0, near: 0 };
  const pointer = { over: false, held: false, x: 0, y: 0, moved: 0 };

  function start() {
    const { count, shape } = settings;
    crowd = createCrowd(count, layOut(shape, count));
    points?.destroy();
    points = createPoints(
      gl,
      Float32Array.from({ length: count }, (_, grain) => luck(grain, 1)),
    );
  }
  start();
  if (!points) {
    canvas.remove();
    return nothing;
  }

  /** How much of the canvas half the shape takes. */
  const fit = (): [number, number] => {
    const small = Math.min(host.clientWidth, host.clientHeight) * 0.72;
    return [small / (host.clientWidth || 1), small / (host.clientHeight || 1)];
  };

  function paint(seconds: number): boolean {
    if (gl.isContextLost() || !points) return false;
    time += seconds;
    if (!still) {
      if (!pointer.held) spin = near(spin, 0.32, seconds, 1.6);
      if (!pointer.held) yaw += spin * seconds;
      finger.near = near(finger.near, Number(pointer.over && !pointer.held), seconds, 9);
      crowd.step(seconds, finger, Math.sin(yaw), Math.cos(yaw));
    }
    const [red, green, blue] = rgbOf(ink);
    points.draw(crowd.at, crowd.speed, {
      turn: turnOf(yaw, 0.22),
      fit: fit(),
      grain:
        ((settings.grain * canvas.width) / (host.clientWidth || 1)) *
        Math.min(3.4, 1.6 + Math.min(host.clientWidth, host.clientHeight) / 260),
      time,
      colors: settings.colors.flatMap((color) => [...rgbOf(color)]),
      dark: red + green + blue > 1.5,
    });
    return !still;
  }
  const loop = createPaintLoop(host, paint);

  const sizes = new ResizeObserver(() => {
    const pixel = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.max(1, Math.round(host.clientWidth * pixel));
    canvas.height = Math.max(1, Math.round(host.clientHeight * pixel));
    paint(0);
    loop.wake();
  });
  sizes.observe(host);

  const follow = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    const [wide, high] = fit();
    finger.x = (((event.clientX - box.left) / box.width) * 2 - 1) / wide;
    finger.y = (1 - ((event.clientY - box.top) / box.height) * 2) / high;
  };
  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        follow(event);
        pointer.over = true;
        if (!pointer.held) return;
        const moved = event.clientX - pointer.x;
        pointer.x = event.clientX;
        pointer.moved += Math.abs(moved);
        const turned = (moved / (host.clientWidth || 1)) * 4.5;
        yaw += turned;
        spin = near(spin, Math.max(-7, Math.min(7, turned * 60)), 1 / 60, 14);
      },
      { signal },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        follow(event);
        Object.assign(pointer, { held: true, over: true, x: event.clientX, moved: 0 });
      },
      { signal },
    );
    // A press without a drag blows them apart. The springs bring them back.
    window.addEventListener(
      'pointerup',
      (event) => {
        if (pointer.held && pointer.moved < 6) {
          crowd.burst(finger.x * Math.cos(yaw), finger.y);
        }
        pointer.held = false;
        if (event.pointerType !== 'mouse') pointer.over = false;
      },
      { signal },
    );
    const leave = () => {
      pointer.over = false;
    };
    host.addEventListener('pointerleave', leave, { signal });
    window.addEventListener(
      'pointercancel',
      () => {
        pointer.held = false;
        leave();
      },
      { signal },
    );
  }
  canvas.addEventListener(
    'transitionend',
    () => {
      ink = getComputedStyle(canvas).color;
      paint(0);
    },
    { signal },
  );
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal });
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      start();
      loop.wake();
    },
    { signal },
  );

  return {
    change(next: SwarmSettings) {
      const before = settings;
      settings = next;
      if (next.count !== before.count || (still && next.shape !== before.shape)) start();
      else if (next.shape !== before.shape) crowd.aim(layOut(next.shape, next.count));
      loop.wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      // Browsers allow only a few contexts at a time.
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
