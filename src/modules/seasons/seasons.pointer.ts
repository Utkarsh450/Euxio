import type { Gust } from './leaf.wind';

const FASTEST = 1500;
/** A click on one of these has its own meaning. */
const busy = 'a, button, input, textarea, select, label, summary, dialog, [role]';

/** Follows the pointer over the whole page, without taking anything away from it. */
export function followPointer(onTap?: (x: number, y: number) => void) {
  let now: { x: number; y: number } | null = null;
  let before: { x: number; y: number } | null = null;

  const move = ({ clientX, clientY }: PointerEvent) => {
    now = { x: clientX, y: clientY };
    before ??= now;
  };
  const leave = () => {
    now = null;
    before = null;
  };
  const lift = ({ pointerType }: PointerEvent) => {
    if (pointerType !== 'mouse') leave();
  };
  const tap = ({ target, clientX, clientY }: MouseEvent) => {
    if (target instanceof Element && !target.closest(busy)) onTap?.(clientX, clientY);
  };

  const stopping = new AbortController();
  const options = { passive: true, signal: stopping.signal };
  window.addEventListener('pointermove', move, options);
  window.addEventListener('pointerup', lift, options);
  window.addEventListener('pointercancel', leave, options);
  document.documentElement.addEventListener('pointerleave', leave, options);
  // A click and not a press, so scrolling with a finger does not count.
  if (onTap) window.addEventListener('click', tap, options);

  return {
    /** How the pointer moved since the last frame, or null when it rests. */
    read(seconds: number): Gust | null {
      if (!now || !before || seconds <= 0) return null;
      const [fromX, fromY] = [before.x, before.y];
      const [wayX, wayY] = [now.x - fromX, now.y - fromY];
      before = now;
      if (wayX === 0 && wayY === 0) return null;
      const speed = Math.hypot(wayX, wayY) / seconds;
      const slower = Math.min(1, FASTEST / speed) / seconds;
      return { fromX, fromY, ...now, vx: wayX * slower, vy: wayY * slower };
    },
    stop: () => stopping.abort(),
  };
}
