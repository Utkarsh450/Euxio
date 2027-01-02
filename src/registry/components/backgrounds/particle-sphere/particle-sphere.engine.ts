import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import { isOnBall, touchAt, turnBack, turnOf } from './particle-sphere.hand';
import { createSpherePainter, scaleFor } from './particle-sphere.painter';
import type { SphereColors } from './particle-sphere.types';

export interface SphereSettings {
  colors: SphereColors | null;
  count: number;
  grain: number;
  swell: number;
  force: number;
}
/** Seconds without moving until a press becomes a hold, and how far a finger may tremble. */
const HOLD = 0.24;
const TREMBLES = 7;
const nothing = { change: () => undefined, destroy: () => undefined };

/** A mouse that jumps must not throw them out of the picture. */
const limit = (value: number) => Math.max(-4, Math.min(4, value));
/** Buttons and links on top of it keep working. */
const isControl = (target: EventTarget | null) =>
  target instanceof Element && target.closest('a, button, input, select, textarea, label') !== null;

/** A ball of grains that can be brushed, hit, spun and squeezed. */
export function createSphere(host: HTMLElement, first: SphereSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute inset-0 -z-1 size-full';
  const gl = canvas.getContext('webgl2', { antialias: false });
  let painter = gl && createSpherePainter(gl, still);
  if (!gl || !painter) return nothing;
  host.prepend(canvas);
  const events = new AbortController();
  const { signal } = events;
  const size = { width: 1, height: 1 };
  let time = 0;
  let yaw = 0.4;
  let tip = 0.24;
  const spin = { yaw: 0, tip: 0 };
  let hand: { x: number; y: number; since: number; isTurning: boolean } | null = null;
  let isHeld = false;
  let hold = 0;
  let burst = 0;
  let hit: [number, number, number, number] = [0, 0, 1, 9];
  const pointer = { x: 0, y: 0, right: 0, up: 0, much: 0, isHere: false };
  let ink = rgbOf('#888');
  let untilInk = 0;

  function paint(seconds: number): boolean {
    if (!gl || !painter || gl.isContextLost()) return false;
    time += seconds;
    hit[3] += seconds;
    untilInk -= seconds;
    if (untilInk <= 0) {
      // The theme may change at any time, and the color fades over when it does.
      untilInk = 0.2;
      ink = rgbOf(getComputedStyle(host).color);
    }
    if (hand && !hand.isTurning && !isHeld) {
      hand.since += seconds;
      if (hand.since > HOLD && !still) {
        isHeld = true;
        playSound('on', -5);
      }
    }
    hold = near(hold, isHeld ? 1 : 0, seconds, isHeld ? 3.6 : 16);
    if (!hand?.isTurning) {
      yaw += (spin.yaw + (still ? 0 : 0.13)) * seconds;
      tip += spin.tip * seconds;
      const calm = Math.exp(-seconds * 1.7);
      spin.yaw *= calm;
      spin.tip *= calm;
      if (!still) tip = near(tip, 0.24, seconds, 0.3);
    }
    pointer.much = near(pointer.much, pointer.isHere && !hand ? 1 : 0, seconds, 9);
    const turn = turnOf(yaw, tip);
    const touch = turnBack(turn, touchAt(pointer.x, pointer.y));
    painter.fill(settings.count);
    painter.paint({
      ...size,
      time,
      seconds: Math.min(seconds, 1 / 30),
      turn,
      touch: [...touch, pointer.much],
      drag: turnBack(turn, [pointer.right, pointer.up, 0]),
      hit,
      hold,
      burst,
      seen: still ? 1 : Math.min(1, time * 1.4),
      swell: settings.swell,
      force: settings.force,
      grain: settings.grain,
      colors: [
        settings.colors ? rgbOf(settings.colors[0]) : ink,
        settings.colors ? rgbOf(settings.colors[1]) : ink,
        rgbOf(settings.colors?.[2] ?? '#4d7cdc'),
        ink,
      ],
    });
    burst = 0;
    const rests = Math.exp(-seconds * 9);
    pointer.right *= rests;
    pointer.up *= rests;
    return !still;
  }
  const loop = createPaintLoop(host, paint);

  function measure() {
    size.width = Math.max(1, host.clientWidth);
    size.height = Math.max(1, host.clientHeight);
    const pixel = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(size.width * pixel);
    canvas.height = Math.round(size.height * pixel);
    paint(0);
    loop.wake();
  }
  const sizes = new ResizeObserver(measure);
  sizes.observe(host);

  /** From the middle of the ball, up is more, and 1 is its edge. */
  function placeOf(event: PointerEvent) {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host) * scaleFor(size.width, size.height) * 1.045;
    return {
      x: (event.clientX - box.left - box.width / 2) / scale,
      y: (box.top + box.height / 2 - event.clientY) / scale,
    };
  }
  let last = 0;
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || isControl(event.target)) return;
      capturePointer(host, event.pointerId);
      hand = { ...placeOf(event), since: 0, isTurning: false };
      last = event.timeStamp;
      Object.assign(spin, { yaw: 0, tip: 0 });
      loop.wake();
    },
    { signal },
  );
  host.addEventListener(
    'pointermove',
    (event) => {
      const spot = placeOf(event);
      const seconds = Math.max(0.004, (event.timeStamp - last) / 1000);
      last = event.timeStamp;
      if (pointer.much > 0.02) {
        pointer.right = pointer.right * 0.5 + limit((spot.x - pointer.x) / seconds) * 0.5;
        pointer.up = pointer.up * 0.5 + limit((spot.y - pointer.y) / seconds) * 0.5;
      }
      Object.assign(pointer, spot);
      pointer.isHere = event.pointerType === 'mouse';
      if (!hand) return;
      const [x, y] = [spot.x - hand.x, spot.y - hand.y];
      if (!hand.isTurning) {
        if (isHeld || Math.hypot(x, y) * scaleFor(size.width, size.height) < TREMBLES) return;
        hand.isTurning = true;
      }
      hand.x = spot.x;
      hand.y = spot.y;
      const [byYaw, byTip] = [x * 1.05, -y * 0.95];
      yaw += byYaw;
      tip = Math.max(-1.3, Math.min(1.3, tip + byTip));
      spin.yaw = spin.yaw * 0.6 + (byYaw / seconds) * 0.4;
      spin.tip = spin.tip * 0.6 + (byTip / seconds) * 0.4;
      if (still) paint(0);
    },
    { signal },
  );
  host.addEventListener(
    'pointerup',
    () => {
      if (isHeld) {
        burst = 0.35 + hold * 0.65;
        playSound('whoosh');
      } else if (hand && !hand.isTurning && isOnBall(hand.x, hand.y) && !still) {
        hit = [...turnBack(turnOf(yaw, tip), touchAt(hand.x, hand.y)), 0];
        playSound('drop');
      }
      hand = null;
      isHeld = false;
    },
    { signal },
  );
  host.addEventListener(
    'pointercancel',
    () => {
      hand = null;
      isHeld = false;
    },
    { signal },
  );
  host.addEventListener('pointerleave', () => (pointer.isHere = false), { signal });
  // On a phone a long press would open a menu in the middle of it.
  host.addEventListener(
    'contextmenu',
    (event) => !isControl(event.target) && event.preventDefault(),
    { signal },
  );
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal });
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      painter = createSpherePainter(gl, still);
      measure();
    },
    { signal },
  );

  return {
    change(next: SphereSettings) {
      settings = next;
      if (still) paint(0);
      loop.wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
