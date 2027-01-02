import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { hueAt } from '@/registry/core/hues';
import { boxIn } from '@/registry/core/box';
import { MOST, swarmFragment, swarmVertex } from './swarm-select.shader';
import type { SwarmOption } from './swarm-select.types';

export interface SwarmSettings {
  isOpen: boolean;
  options: readonly SwarmOption[];
}

/** Seconds the list needs to build itself, to fall apart again, and to be drawn into the button. */
const BUILDS = 0.95;
const LEAVES = 0.5;
const FLIES = 1.15;
const AROUND = 72;

export const colorAt = (options: readonly SwarmOption[], index: number) =>
  options[index]?.color ?? hueAt(index);

const nothing = { change: () => undefined, choose: () => undefined, destroy: () => undefined };

function programOf(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, swarmVertex],
    [gl.FRAGMENT_SHADER, swarmFragment],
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

/** The swarm around a select. `host` holds the button and the list. */
export function createSwarm(host: HTMLElement, first: SwarmSettings, still: boolean) {
  let settings = first;
  const list = host.querySelector<HTMLElement>('[role="listbox"]');
  const door = host.querySelector<HTMLElement>('[data-door]');
  const button = host.querySelector<HTMLElement>('[role="combobox"]');
  if (!list || !door || !button) return nothing;
  const canvas = document.createElement('canvas');
  const gl = still ? null : canvas.getContext('webgl2', { antialias: false });
  const program = gl && programOf(gl);
  /** From 0, folded into the button, to 1, a list you can use. */
  let open = first.isOpen ? 1 : 0;
  let gone = -1;
  let time = Math.random() * 50;
  let chosen = { row: 0, color: rgbOf('#4d7cdc') };
  let count = 0;
  let isReady = false;
  const view = { width: 1, height: 1, pixel: 1 };
  const places = new Map<string, WebGLUniformLocation | null>();

  if (gl && program) {
    canvas.ariaHidden = 'true';
    canvas.className = 'pointer-events-none absolute z-30 text-card';
    host.append(canvas);
  }

  /** The list appears behind the sparks that land, and is eaten away by those that leave. */
  function show() {
    if (!list) return;
    const hole = gone * 620;
    const isSeen = gone < 0 ? open > 0 : hole < list.offsetHeight + list.offsetWidth;
    list.style.visibility = isSeen ? 'visible' : 'hidden';
    if (!gl || !program) return;
    const edge = (open - 0.46) / 0.42;
    const middle = ((chosen.row + 0.5) / Math.max(1, settings.options.length)) * 100;
    if (gone >= 0)
      list.style.maskImage = `radial-gradient(circle at 50% ${middle}%, transparent ${hole}px, #000 ${hole + 70}px)`;
    else
      list.style.maskImage =
        open >= 1
          ? ''
          : `linear-gradient(to bottom, #000 ${edge * 125 - 25}%, transparent ${edge * 125}%)`;
  }

  /** Measures both, and scatters sparks over the whole list. */
  function prepare() {
    if (!gl || !program || !list) return;
    const box = boxIn(host, list.getBoundingClientRect());
    // Never wider than the window, or the page would scroll sideways.
    const { left, right } = host.getBoundingClientRect();
    const beside = Math.max(
      0,
      Math.min(AROUND, left, document.documentElement.clientWidth - right),
    );
    view.pixel = Math.min(2, window.devicePixelRatio);
    view.width = host.offsetWidth + beside * 2;
    view.height = box.y + box.height + AROUND * 2;
    Object.assign(canvas.style, {
      left: `${-beside}px`,
      top: `${-AROUND}px`,
      width: `${view.width}px`,
      height: `${view.height}px`,
    });
    canvas.width = Math.round(view.width * view.pixel);
    canvas.height = Math.round(view.height * view.pixel);
    const step = 2.9;
    const [across, down] = [Math.floor(box.width / step), Math.floor(box.height / step)];
    const sparks = new Float32Array(across * down * 4);
    for (let i = 0; i < across * down; i += 1)
      sparks.set(
        [
          ((i % across) + 0.5) / across,
          (Math.floor(i / across) + 0.5) / down,
          Math.random(),
          Math.random(),
        ],
        i * 4,
      );
    count = across * down;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, sparks, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    const at = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    };
    const spot = boxIn(host, door?.getBoundingClientRect() ?? new DOMRect());
    gl.uniform2f(at('uRoom'), view.width, view.height);
    gl.uniform4f(at('uList'), box.x + beside, box.y + AROUND, box.width, box.height);
    gl.uniform3f(
      at('uDoor'),
      spot.x + spot.width / 2 + beside,
      spot.y + spot.height / 2 + AROUND,
      0,
    );
    gl.uniform1f(at('uPixel'), view.pixel);
    gl.uniform1f(at('uRows'), Math.min(MOST, settings.options.length));
    gl.uniform3fv(
      at('uHues[0]'),
      Array.from({ length: MOST }, (_, i) => [...rgbOf(colorAt(settings.options, i))]).flat(),
    );
    isReady = true;
  }

  function paint(seconds: number): boolean {
    time += seconds;
    const goal = settings.isOpen ? 1 : 0;
    if (!gl || !program) {
      open = goal;
      show();
      return false;
    }
    if (gone >= 0) {
      gone += seconds / FLIES;
      if (gone >= 1.25) {
        gone = -1;
        open = 0;
      }
    } else if (open !== goal) {
      if (!isReady) prepare();
      open =
        goal > open ? Math.min(1, open + seconds / BUILDS) : Math.max(0, open - seconds / LEAVES);
    }
    show();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const isFlying = gone >= 0 || (open > 0 && open < 1);
    if (!isFlying) {
      isReady = false;
      return gone >= 0 || open !== goal;
    }
    const at = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(at('uTime'), time);
    gl.uniform1f(at('uOpen'), open);
    gl.uniform1f(at('uGone'), gone);
    gl.uniform1f(at('uRow'), chosen.row);
    gl.uniform3f(at('uChosen'), ...chosen.color);
    gl.drawArrays(gl.POINTS, 0, count);
    return true;
  }
  const loop = createPaintLoop(host, paint);
  show();

  return {
    change(next: SwarmSettings) {
      const turned = next.isOpen !== settings.isOpen;
      settings = next;
      if (!turned) return;
      if (next.isOpen && gone >= 0) {
        // Opened again while the last swarm still flies: a new one sets out.
        gone = -1;
        open = 0;
      }
      if (still || !gl) paint(0);
      loop.wake();
    },
    /** The list breaks up around this row, and flies into the button. */
    choose(row: number) {
      if (!gl || !program) return;
      chosen = { row, color: rgbOf(colorAt(settings.options, row)) };
      prepare();
      gone = 0;
      paint(0);
      const color = colorAt(settings.options, row);
      // It arrives with a push.
      button?.animate(
        [
          { transform: 'scale(1)', boxShadow: `0 0 0 0 ${color}00` },
          { transform: 'scale(1.035)', boxShadow: `0 0 34px 4px ${color}88`, offset: 0.35 },
          { transform: 'scale(1)', boxShadow: `0 0 0 0 ${color}00` },
        ],
        { duration: 620, delay: 760, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      );
      door?.animate(
        [
          { transform: 'scale(0.2)', offset: 0 },
          { transform: 'scale(0.45)', offset: 0.5 },
          { transform: 'scale(1.5)', offset: 0.78 },
          { transform: 'scale(1)' },
        ],
        { duration: 1250, easing: 'ease-out' },
      );
      loop.wake();
    },
    destroy() {
      loop.destroy();
      canvas.remove();
      list.style.cssText = '';
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
