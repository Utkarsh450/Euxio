import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { near } from '@/registry/core/stage-loop';
import { orbFragment, orbVertex } from './agent-orb.shader';
import { atRest, followLevel, goalOf, stepMix, turnOf } from './agent-orb.states';
import type { AgentOrbProps, OrbState } from './agent-orb.types';

export interface OrbSettings {
  state: OrbState;
  level: AgentOrbProps['level'];
  colors: readonly [string, string];
  count: number;
}

const nothing = { change: () => undefined, destroy: () => undefined };

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, orbVertex],
    [gl.FRAGMENT_SHADER, orbFragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  return { program, at };
}

export function createOrb(host: HTMLElement, first: OrbSettings, still: boolean) {
  let settings = first;
  // A canvas of its own for each start, because a context that was given back cannot be used again.
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className =
    'pointer-events-none absolute inset-0 size-full transition-[color] duration-75';
  const context = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!context) return nothing;
  const gl = context;
  let made = createProgram(gl);
  if (!made) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;

  let mix = still ? goalOf(first.state) : atRest;
  let ink = getComputedStyle(canvas).color;
  let [time, turn, speed, level] = [0, 0.4, turnOf(first.state), 0];
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };

  function paint(seconds: number): boolean {
    if (gl.isContextLost() || !made) return false;
    const { state } = settings;
    if (!still) {
      time += seconds;
      mix = stepMix(mix, state, seconds);
      speed = near(speed, turnOf(state), seconds, 2.4);
      turn += speed * seconds;
      const heard = state === 'listening' || state === 'speaking' ? (settings.level?.() ?? 0) : 0;
      level = followLevel(level, heard, seconds);
      lean.x = near(lean.x, lean.toX, seconds, 5);
      lean.y = near(lean.y, lean.toY, seconds, 5);
    }
    const { at, program } = made;
    const small = Math.min(canvas.width, canvas.height);
    gl.viewport((canvas.width - small) / 2, (canvas.height - small) / 2, small, small);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const [red, green, blue] = rgbOf(ink);
    const numbers = {
      uCount: settings.count,
      uTime: time,
      uTurn: turn,
      uLevel: level,
      uListen: mix.listen,
      uThink: mix.think,
      uSpeak: mix.speak,
      uDone: mix.done,
      uFit: 0.92,
      // Fewer grains are larger, so a small orb is as full as a large one.
      uGrain: Math.max(1.6, (small / Math.sqrt(settings.count)) * 0.6),
      uDark: Number(red + green + blue > 1.5),
    };
    for (const [name, value] of Object.entries(numbers)) gl.uniform1f(at(name), value);
    gl.uniform2f(at('uLean'), lean.x, lean.y);
    gl.uniform3f(at('uNear'), ...rgbOf(settings.colors[0]));
    gl.uniform3f(at('uFar'), ...rgbOf(settings.colors[1]));
    gl.drawArrays(gl.POINTS, 0, settings.count);
    // A finished orb rests once it has come together.
    return !still && !(state === 'done' && mix.done > 0.999 && Math.abs(lean.x - lean.toX) < 0.002);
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

  if (!still) {
    // It looks after the pointer a little, wherever that is on the page.
    window.addEventListener(
      'pointermove',
      (event) => {
        const box = host.getBoundingClientRect();
        const reach = Math.max(320, box.width * 2);
        const part = (off: number) => Math.max(-1, Math.min(1, off / reach)) * 0.5;
        lean.toX = -part(event.clientX - box.left - box.width / 2);
        lean.toY = -part(event.clientY - box.top - box.height / 2);
        loop.wake();
      },
      { signal, passive: true },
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
      made = createProgram(gl);
      loop.wake();
    },
    { signal },
  );

  return {
    change(next: OrbSettings) {
      settings = next;
      if (still) mix = goalOf(next.state);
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
