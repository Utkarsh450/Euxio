import type { MotionValue } from 'motion/react';
import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { near } from '@/registry/core/stage-loop';
import { linkProgram, pageVertex } from '@/registry/core/webgl';
import { fireFragment } from './burn-note.shader';

export interface FireSettings {
  /** From 0, whole, to 1, gone. */
  burnt: MotionValue<number>;
  isBurning: boolean;
  /** Somebody is reading: the fire is small, and waits. */
  isWaiting: boolean;
}
/** Room around the note for flames and smoke. */
const SPACE = 120;
const nothing = { change: () => undefined, destroy: () => undefined };

/** How much of the note is still clean, in pixels from the left. A little more than the fire covers. */
export const cleanOf = (width: number, burnt: number) =>
  burnt <= 0 ? width + 60 : width * (1 - burnt) + 26 * (1 - burnt) - 70 * burnt + 30;

/** Sets a note on fire. `host` lies exactly on it. */
export function createFire(host: HTMLElement, first: FireSettings, still: boolean) {
  let settings = first;
  if (still) return nothing;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute';
  const gl = canvas.getContext('webgl2', { antialias: false });
  const fire = gl && linkProgram(gl, pageVertex, fireFragment);
  if (!gl || !fire) return nothing;
  host.append(canvas);
  const size = { width: 1, height: 1, beside: SPACE, pixel: 1 };
  let time = Math.random() * 30;
  let flames = 0;
  let steam = 0;
  let isDark = false;

  function paint(seconds: number): boolean {
    if (!gl || !fire || gl.isContextLost()) return false;
    const { burnt, isBurning, isWaiting } = settings;
    const now = burnt.get();
    time += seconds * (isWaiting && isBurning ? 0.55 : 1);
    const goal = isBurning ? (isWaiting ? 0.5 : 1) : 0;
    flames = near(flames, goal, seconds, goal > flames ? 5 : 11);
    steam = Math.max(0, steam - seconds * 0.85);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const isSeen = now > 0 || flames > 0.01 || steam > 0;
    if (!isSeen || (now >= 1 && flames < 0.01)) return isBurning;
    gl.useProgram(fire.program);
    const { at } = fire;
    gl.uniform2f(at('uRoom'), size.width + size.beside * 2, size.height + SPACE * 2);
    gl.uniform2f(at('uBox'), size.width, size.height);
    gl.uniform2f(at('uSpace'), size.beside, SPACE);
    gl.uniform1f(at('uTime'), time);
    gl.uniform1f(at('uBurnt'), now);
    gl.uniform1f(at('uFire'), flames);
    gl.uniform1f(at('uSteam'), steam);
    gl.uniform1f(at('uPixel'), size.pixel);
    gl.uniform1f(at('uRound'), 20);
    gl.uniform1f(at('uDark'), Number(isDark));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
  const loop = createPaintLoop(host, paint);
  const isDarkNow = () => {
    const [red, green, blue] = rgbOf(getComputedStyle(host).color);
    return red + green + blue > 1.5;
  };
  const sizes = new ResizeObserver(() => {
    size.width = Math.max(1, host.offsetWidth);
    size.height = Math.max(1, host.offsetHeight);
    size.pixel = Math.min(2, window.devicePixelRatio);
    isDark = isDarkNow();
    const { left, right } = host.getBoundingClientRect();
    // Never wider than the window, or the page would scroll sideways.
    size.beside = Math.max(0, Math.min(SPACE, left, document.documentElement.clientWidth - right));
    Object.assign(canvas.style, {
      left: `${-size.beside}px`,
      top: `${-SPACE}px`,
      width: `${size.width + size.beside * 2}px`,
      height: `${size.height + SPACE * 2}px`,
    });
    canvas.width = Math.round((size.width + size.beside * 2) * size.pixel);
    canvas.height = Math.round((size.height + SPACE * 2) * size.pixel);
    paint(0);
    loop.wake();
  });
  sizes.observe(host);

  return {
    change(next: FireSettings) {
      if (settings.isBurning && !next.isBurning && next.burnt.get() < 1) steam = 1;
      settings = next;
      isDark = isDarkNow();
      loop.wake();
    },
    destroy() {
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
