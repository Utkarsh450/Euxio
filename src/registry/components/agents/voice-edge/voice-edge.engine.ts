import { pageVertex } from '@/registry/core/webgl';
import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { near } from '@/registry/core/stage-loop';
import { edgeFragment } from './voice-edge.shader';
import { createEcho } from './voice-edge.sound';
import type { EdgeState } from './voice-edge.types';

export interface EdgeSettings {
  state: EdgeState;
  level: (() => number) | undefined;
  colors: readonly string[];
  round: number;
}
/** Room around the card for the light. */
const ROOM = 92;
const moods = ['listening', 'thinking', 'speaking', 'done'] as const;
const nothing = { change: () => undefined, destroy: () => undefined };

function programOf(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, pageVertex],
    [gl.FRAGMENT_SHADER, edgeFragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** The light around a card. `host` lies exactly on it. */
export function createEdge(host: HTMLElement, first: EdgeSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute';
  const gl = canvas.getContext('webgl2', { antialias: false });
  let program = gl && programOf(gl);
  if (!gl || !program) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!program) return null;
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  const echo = createEcho();
  const mood = moods.map((one) => Number(one === first.state));
  const size = { width: 1, height: 1, x: ROOM, pixel: 1 };
  let time = Math.random() * 40;
  /** 1 right after it is done, and 0 a second later. */
  let done = 0;
  let isDark = true;

  function paint(seconds: number): boolean {
    if (gl?.isContextLost() || !gl || !program) return false;
    const { state, level, colors, round } = settings;
    // Less motion: the light says what goes on, and stays where it is.
    time += still ? 0 : seconds * (state === 'thinking' ? 1.15 : 1);
    done = Math.max(0, done - seconds * 0.95);
    const isLoud = state === 'listening' || state === 'speaking';
    const loud = isLoud ? (still ? 0.3 : (level?.() ?? 0)) : 0;
    echo.hear(loud, seconds || 1 / 60);
    let moves = state !== 'idle' && state !== 'done';
    for (const [index, one] of moods.entries()) {
      const goal = Number(one === state);
      const now = near(mood[index] ?? 0, goal, seconds || 1, 5.5);
      mood[index] = Math.abs(now - goal) < 0.003 ? goal : now;
      moves ||= mood[index] !== goal;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform2f(at('uRoom'), size.width + size.x * 2, size.height + ROOM * 2);
    gl.uniform2f(at('uHalf'), size.width / 2, size.height / 2);
    gl.uniform1f(at('uRound'), Math.min(round, size.height / 2, size.width / 2));
    gl.uniform1f(at('uTime'), time);
    gl.uniform1f(at('uPixel'), size.pixel);
    gl.uniform1f(at('uDark'), Number(isDark));
    gl.uniform1f(at('uDone'), done);
    gl.uniform1fv(at('uPast[0]'), echo.past);
    gl.uniform4f(at('uMood'), mood[0] ?? 0, mood[1] ?? 0, mood[2] ?? 0, mood[3] ?? 0);
    gl.uniform3fv(
      at('uColors[0]'),
      Array.from({ length: 5 }, (_, i) => [
        ...rgbOf(colors[i % Math.max(1, colors.length)] ?? '#4d7cdc'),
      ]).flat(),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (still) return false;
    // Also at rest a faint light goes round, so the card never looks switched off.
    return moves || done > 0 || !echo.isQuiet || state === 'idle' || state === 'done';
  }
  const loop = createPaintLoop(host, paint);

  const isDarkNow = () => {
    const [red, green, blue] = rgbOf(getComputedStyle(host).color);
    return red + green + blue > 1.5;
  };
  const sizes = new ResizeObserver(() => {
    size.width = Math.max(1, host.offsetWidth);
    size.height = Math.max(1, host.offsetHeight);
    // Soft light needs no more than this, and a large card would cost too much.
    size.pixel = Math.min(1.5, window.devicePixelRatio);
    const { left, right } = host.getBoundingClientRect();
    size.x = Math.max(0, Math.min(ROOM, left, document.documentElement.clientWidth - right));
    const [width, height] = [size.width + size.x * 2, size.height + ROOM * 2];
    Object.assign(canvas.style, {
      left: `${-size.x}px`,
      top: `${-ROOM}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    canvas.width = Math.round(width * size.pixel);
    canvas.height = Math.round(height * size.pixel);
    isDark = isDarkNow();
    paint(0);
    loop.wake();
  });
  sizes.observe(host);
  const theme = new MutationObserver(() => {
    isDark = isDarkNow();
    loop.wake();
  });
  theme.observe(document.documentElement, { attributes: true });
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal });
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      places.clear();
      program = programOf(gl);
      loop.wake();
    },
    { signal },
  );

  return {
    change(next: EdgeSettings) {
      if (next.state === 'done' && settings.state !== 'done') done = still ? 0 : 1;
      settings = next;
      loop.wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      theme.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
