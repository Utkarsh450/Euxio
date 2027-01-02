import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage } from '@/registry/core/canvas-engine';
import { near } from '@/registry/core/stage-loop';
import { beadsFor, gravity, RADIUS, roll, tipped, type Bead } from './voice-beads.physics';
import type { BeadsState } from './voice-beads.types';

export interface BeadsSettings {
  state: BeadsState;
  level: (() => number) | undefined;
  colors: readonly string[];
  depth: number;
  round: number;
}
const TONES = 36;
/** Size of one painted bead with its glow, in pixels. */
const SPRITE = RADIUS * 5;
const nothing = { change: () => undefined, destroy: () => undefined };

/** Every tone once, with its light and its glow: hundreds of gradients a frame would be slow. */
function paintTones(colors: readonly string[], pixel: number) {
  const sheet = document.createElement('canvas');
  const size = Math.ceil(SPRITE * pixel);
  sheet.width = size * TONES;
  sheet.height = size;
  const pen = sheet.getContext('2d');
  const all = colors.map((color) => rgbOf(color));
  if (!pen || all.length === 0) return { sheet, size };
  for (let i = 0; i < TONES; i += 1) {
    // Around in a circle, so that it can wander without a seam.
    const at = (i / TONES) * all.length;
    const [from, to] = [all[Math.floor(at) % all.length], all[Math.ceil(at) % all.length]];
    if (!from || !to) continue;
    const mix = from.map((value, part) =>
      Math.round((value + ((to[part] ?? value) - value) * (at % 1)) * 255),
    );
    const color = mix.join(' ');
    const middle = size * (i + 0.5);
    const r = RADIUS * pixel;
    const glow = pen.createRadialGradient(middle, size / 2, r * 0.6, middle, size / 2, size / 2);
    glow.addColorStop(0, `rgb(${color} / 0.42)`);
    glow.addColorStop(1, `rgb(${color} / 0)`);
    pen.fillStyle = glow;
    pen.fillRect(size * i, 0, size, size);
    const ball = pen.createRadialGradient(
      middle - r * 0.35,
      size / 2 - r * 0.42,
      r * 0.05,
      middle,
      size / 2,
      r,
    );
    ball.addColorStop(0, '#fff');
    ball.addColorStop(0.32, `rgb(${color})`);
    ball.addColorStop(1, `rgb(${mix.map((value) => Math.round(value * 0.66)).join(' ')})`);
    pen.fillStyle = ball;
    pen.beginPath();
    pen.arc(middle, size / 2, r * 0.94, 0, 7);
    pen.fill();
  }
  return { sheet, size };
}

/** Beads in a box. What the assistant does decides what happens to the box. */
export function createBeads(host: HTMLElement, first: BeadsSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'absolute inset-0 size-full';
  host.append(canvas);
  let beads: Bead[] = [];
  let tones: ReturnType<typeof paintTones> | null = null;
  let time = 0;
  let loud = 0;
  let isNew = true;
  const hand = { x: -999, y: -999, right: 0, down: 0 };

  function pour(width: number, height: number, seconds: number) {
    const wanted = beadsFor(width, settings.depth);
    // Out of the button on the right, and not all at once.
    for (let i = 0; i < Math.ceil(seconds * 430) && beads.length < wanted; i += 1)
      beads.push({
        x: width - 34 - Math.random() * 22,
        y: height * 0.45 + Math.random() * 10,
        right: -120 - Math.random() * 520,
        down: -60 - Math.random() * 190,
      });
  }
  function shake(width: number, height: number, seconds: number) {
    const { state, level } = settings;
    const isHeard = state === 'listening' || state === 'speaking';
    loud = near(loud, isHeard ? Math.min(1, Math.max(0, level?.() ?? 0)) : 0, seconds, 26);
    if (loud < 0.03) return;
    for (const bead of beads) {
      // A voice comes from the middle, an answer runs through from the left.
      const at = bead.x / width;
      const away =
        state === 'speaking'
          ? 0.5 + 0.5 * Math.sin(at * 9 - time * 8)
          : Math.exp(-(((at - 0.5 - Math.sin(time * 0.9) * 0.14) / 0.24) ** 2));
      const closeness = Math.max(0, 1 - (height - bead.y) / 60);
      if (Math.random() > seconds * 17 * loud * closeness) continue;
      bead.down -= (110 + Math.random() * 330) * loud * (0.2 + away);
      bead.right += (Math.random() - 0.5) * 90 * loud;
    }
  }
  const stage = createCanvasStage(host, canvas, {
    resized() {
      tones = null;
    },
    paint(seconds) {
      const { pen, size } = stage ?? {};
      if (!pen || !size) return false;
      const { width, height } = size;
      const { state, colors, round } = settings;
      const isIdle = state === 'idle';
      time += seconds;
      tones ??= paintTones(colors, Math.min(2, window.devicePixelRatio));
      if (!isIdle && seconds > 0) pour(width, height, still ? 9 : seconds);
      if (isNew && state === 'done' && seconds > 0) {
        isNew = false;
        for (const bead of beads) bead.down -= 190 + Math.random() * 210;
      }
      if (!still) shake(width, height, seconds);
      for (const bead of beads) {
        const [x, y] = [bead.x - hand.x, bead.y - hand.y];
        const far = Math.hypot(x, y);
        if (far > 30 || far < 0.01) continue;
        const much = (1 - far / 30) * seconds;
        bead.right += (x / far) * much * 5200 + hand.right * much * 9;
        bead.down += (y / far) * much * 5200 + hand.down * much * 9;
      }
      hand.right *= 0.8;
      hand.down *= 0.8;
      const box = { width, height, round, hasFloor: !isIdle };
      const pull = state === 'thinking' && !still ? tipped(time) : gravity;
      // With less motion they are simply there: the fall happens before the first picture.
      for (let i = still ? 90 : 1; i > 0; i -= 1) roll(beads, still ? 1 / 60 : seconds, pull, box);
      beads = beads.filter(({ y }) => y < height + 20);
      pen.clearRect(0, 0, width, height);
      for (const { x, y } of beads) {
        const tone =
          Math.floor((x / width) * TONES * 0.82 + (height - y) * 0.09 - time * 1.6) % TONES;
        const from = ((tone + TONES) % TONES) * tones.size;
        pen.drawImage(
          tones.sheet,
          from,
          0,
          tones.size,
          tones.size,
          x - SPRITE / 2,
          y - SPRITE / 2,
          SPRITE,
          SPRITE,
        );
      }
      return !still && beads.length + (isIdle ? 0 : 1) > 0;
    },
  });
  if (!stage) {
    canvas.remove();
    return nothing;
  }
  window.addEventListener(
    'pointermove',
    (event) => {
      const { x, y } = stage.placeOf(event);
      if (Math.abs(hand.x) < 9999 && hand.x !== -999) {
        hand.right = Math.max(-60, Math.min(60, x - hand.x)) * 12;
        hand.down = Math.max(-60, Math.min(60, y - hand.y)) * 12;
      }
      hand.x = x;
      hand.y = y;
    },
    { signal: stage.signal, passive: true },
  );

  return {
    change(next: BeadsSettings) {
      if (next.colors !== settings.colors) tones = null;
      if (next.state !== settings.state) isNew = true;
      settings = next;
      stage.wake();
    },
    destroy() {
      stage.destroy();
      canvas.remove();
    },
  };
}
