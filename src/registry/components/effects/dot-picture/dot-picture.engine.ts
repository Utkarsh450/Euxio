import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { scaleOf } from '@/registry/core/pointer';
import { near } from '@/registry/core/stage-loop';
import { linkProgram, pageVertex } from '@/registry/core/webgl';
import { dotFragment } from './dot-picture.shader';
import type { DotLook } from './dot-picture.types';

export interface DotSettings {
  src: string;
  look: DotLook;
  size: number;
  ink: string | undefined;
  isRevealed: boolean;
}
const nothing = { change: () => undefined, press: () => undefined, destroy: () => undefined };
const looks: Record<DotLook, number> = { dots: 0, letters: 1, dither: 2 };
/** From dark to light, by how much of the cell each one covers. */
export const SIGNS = [' ', '.', ':', '-', '=', '+', 'x', '*', '%', '8', '#', '@'] as const;

function paintSigns(): HTMLCanvasElement {
  const sheet = document.createElement('canvas');
  sheet.width = 64 * SIGNS.length;
  sheet.height = 64;
  const pen = sheet.getContext('2d');
  if (!pen) return sheet;
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, sheet.width, 64);
  pen.fillStyle = '#fff';
  pen.font = '700 70px ui-monospace, Menlo, Consolas, monospace';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  for (const [i, sign] of SIGNS.entries()) pen.fillText(sign, i * 64 + 32, 34);
  return sheet;
}

/** A print of a picture, with a lens in it. */
export function createDots(host: HTMLElement, first: DotSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute inset-0 size-full';
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  const program = gl && linkProgram(gl, pageVertex, dotFragment);
  if (!gl || !program) return nothing;
  canvas.style.opacity = '0';
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;
  const none = gl.createVertexArray();
  const picture = gl.createTexture();
  const letters = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, letters);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintSigns());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const size = { width: 1, height: 1, pixel: 1 };
  const sheet = { width: 1, height: 1, isThere: false };
  const lens = { x: 0, y: 0, toX: 0, toY: 0, much: 0, isHere: false };
  const pressed = { x: 0, y: 0 };
  let image: HTMLImageElement | null = null;
  let seen = 0;
  let open = first.isRevealed ? 1 : 0;
  let time = 0;

  function load() {
    if (image) image.src = '';
    const next = new Image();
    image = next;
    next.crossOrigin = 'anonymous';
    next.decoding = 'async';
    next.addEventListener('load', () => {
      if (image !== next || !gl) return;
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, next);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      Object.assign(sheet, {
        width: next.naturalWidth,
        height: next.naturalHeight,
        isThere: true,
      });
      seen = still ? 1 : 0;
      canvas.style.opacity = '';
      loop.wake();
    });
    next.src = settings.src;
  }

  function paint(seconds: number): boolean {
    if (!gl || !program || !sheet.isThere || gl.isContextLost()) return false;
    time += seconds;
    seen = Math.min(1, seen + seconds / 1.1);
    const goal = settings.isRevealed ? 1 : 0;
    open = still ? goal : near(open, goal, seconds, goal ? 3.4 : 4.6);
    if (Math.abs(goal - open) < 0.002) open = goal;
    lens.much = near(lens.much, lens.isHere ? 1 : 0, seconds, 6);
    lens.x = near(lens.x, lens.toX, seconds, still ? 60 : 11);
    lens.y = near(lens.y, lens.toY, seconds, still ? 60 : 11);
    const { at } = program;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program.program);
    gl.bindVertexArray(none);
    for (const [i, [name, one]] of (
      [
        ['uPicture', picture],
        ['uLetters', letters],
      ] as const
    ).entries()) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, one);
      gl.uniform1i(at(name), i);
    }
    gl.activeTexture(gl.TEXTURE0);
    // As `object-fit: cover` would cut it.
    const scale = Math.max(size.width / sheet.width, size.height / sheet.height);
    gl.uniform2f(
      at('uCover'),
      size.width / (sheet.width * scale),
      size.height / (sheet.height * scale),
    );
    gl.uniform2f(at('uSheet'), sheet.width, sheet.height);
    gl.uniform2f(at('uView'), size.width, size.height);
    const wide = Math.min(190, Math.min(size.width, size.height) * 0.46);
    gl.uniform4f(at('uLens'), lens.x, lens.y, lens.much, wide);
    gl.uniform3f(at('uPress'), pressed.x, pressed.y, 0);
    gl.uniform3f(at('uInk'), ...(settings.ink ? rgbOf(settings.ink) : ([1, 1, 1] as const)));
    gl.uniform1f(at('uHasInk'), settings.ink ? 1 : 0);
    gl.uniform1f(at('uTime'), still ? 0 : time);
    gl.uniform1f(at('uPixel'), size.pixel);
    gl.uniform1f(at('uSize'), settings.size);
    gl.uniform1f(at('uLook'), looks[settings.look]);
    gl.uniform1f(at('uSeen'), seen);
    gl.uniform1f(at('uOpen'), open);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return !still || lens.isHere || lens.much > 0.003;
  }
  const loop = createPaintLoop(host, paint);
  const sizes = new ResizeObserver(() => {
    size.width = Math.max(1, host.clientWidth);
    size.height = Math.max(1, host.clientHeight);
    size.pixel = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(size.width * size.pixel);
    canvas.height = Math.round(size.height * size.pixel);
    paint(0);
    loop.wake();
  });
  sizes.observe(host);
  const placeOf = (event: MouseEvent) => {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host);
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  };
  for (const name of ['pointermove', 'pointerdown'] as const)
    host.addEventListener(
      name,
      (event) => {
        const { x, y } = placeOf(event);
        Object.assign(lens, { toX: x, toY: y, isHere: true });
        // It opens where the pointer came in, and does not fly there.
        if (lens.much < 0.03) Object.assign(lens, { x, y });
        loop.wake();
      },
      { signal },
    );
  for (const name of ['pointerleave', 'pointercancel'] as const)
    host.addEventListener(name, () => (lens.isHere = false), { signal });
  load();

  return {
    /** Where the real picture spreads from. A key has no place, so it begins in the middle. */
    press(event: MouseEvent | null) {
      Object.assign(pressed, event ? placeOf(event) : { x: size.width / 2, y: size.height / 2 });
    },
    change(next: DotSettings) {
      const old = settings;
      settings = next;
      if (next.src !== old.src) load();
      loop.wake();
    },
    destroy() {
      events.abort();
      if (image) image.src = '';
      image = null;
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
