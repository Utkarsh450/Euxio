import { rgbOf, type Rgb } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import {
  around,
  fly,
  newRibbon,
  stripsOf,
  wander,
  type Ribbon,
  type Strip,
} from './silk-ribbons.motion';

export interface RibbonSettings {
  colors: readonly string[];
  thickness: number;
  length: number;
  speed: number;
}

/** Pixels between two points of a ribbon. */
const GAP = 9;
/** At rest they sink faster, so they soon hang still. */
const HANG = 260;

/** The back is darker, and the silk shines where it turns to the light. */
function shadeOf(color: Rgb, face: number): string {
  const dark = face < 0 ? 0.8 + 0.12 * face : 0.88 + 0.12 * face;
  const shine = Math.max(0, face) ** 6 * 0.42 + Math.max(0, -face) ** 8 * 0.16;
  return `rgb(${color.map((part) => Math.round((part * dark + (1 - part * dark) * shine) * 255)).join(' ')})`;
}

function paintRibbon(pen: CanvasRenderingContext2D, strips: readonly Strip[], color: Rgb) {
  for (const [at, strip] of strips.entries()) {
    const next = strips[at + 1];
    if (!next) break;
    const shade = shadeOf(color, (strip.face + next.face) / 2);
    pen.fillStyle = shade;
    // A thin line of the same color closes the gap between two pieces.
    pen.strokeStyle = shade;
    pen.beginPath();
    pen.moveTo(strip.left.x, strip.left.y);
    pen.lineTo(next.left.x, next.left.y);
    pen.lineTo(next.right.x, next.right.y);
    pen.lineTo(strip.right.x, strip.right.y);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
}

export function createSilkRibbons({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<RibbonSettings>) {
  let settings = first;
  let ribbons: Ribbon[] = [];
  let hand: Spot | null = null;
  let pressed = false;
  let press = 0;
  let time = 4;
  let breath = 0;

  function hang(width: number, height: number) {
    ribbons = settings.colors.map(
      (_, own) => ribbons[own] ?? newRibbon(wander(own, time - 3, width, height), own),
    );
    if (ribbons.some(({ points }) => points.at(-1)?.x !== points[0]?.x)) return;
    // They already fly when you see them for the first time.
    for (let step = 180; step > 0; step -= 1) {
      for (const ribbon of ribbons)
        fly(
          ribbon,
          wander(ribbon.own, time - step / 60, width, height),
          1 / 60,
          GAP * settings.length,
        );
    }
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && hang(stage.size.width, stage.size.height),
    paint(passed) {
      if (!stage) return false;
      // Without motion no time passes, so every repaint gives the same picture.
      const seconds = still ? 0 : passed;
      const { pen, size } = stage;
      time += seconds * settings.speed;
      breath += seconds * (settings.speed > 0 ? 1 : 0);
      press += ((pressed ? 1 : 0) - press) * (1 - Math.exp(-seconds * 6));
      if (!pressed && press < 0.004) press = 0;
      let moving = settings.speed > 0 || press > 0;
      pen.clearRect(0, 0, size.width, size.height);
      pen.lineWidth = 0.8;
      pen.lineJoin = 'round';
      for (const ribbon of ribbons) {
        const { own, points } = ribbon;
        const goal = hand
          ? around(hand, own, breath, press)
          : wander(own, time, size.width, size.height);
        const end = { ...(points.at(-1) ?? goal) };
        if (!still && seconds > 0)
          fly(ribbon, goal, seconds, GAP * settings.length, settings.speed > 0 ? 26 : HANG);
        const last = points.at(-1) ?? goal;
        // The loose end sinks until the ribbon hangs, and then it is calm.
        if (Math.hypot(last.x - end.x, last.y - end.y) > 0.05) moving = true;
        const strips = stripsOf(ribbon, settings.thickness, breath);
        paintRibbon(pen, strips, rgbOf(settings.colors[own] ?? '#ff5c8a'));
      }
      return !still && moving;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        hand = stage.placeOf(event);
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        hand = stage.placeOf(event);
        pressed = true;
        // A tap throws them out like the arms of a star.
        for (const ribbon of ribbons) {
          const turn = (ribbon.own / ribbons.length) * Math.PI * 2 + breath;
          ribbon.speedX += Math.cos(turn) * 2100;
          ribbon.speedY += Math.sin(turn) * 2100;
        }
        playSound('whoosh');
        stage.wake();
      },
      { signal, passive: true },
    );
    const release = () => {
      pressed = false;
    };
    const leave = () => {
      hand = null;
      stage.wake();
    };
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(next: RibbonSettings) {
      settings = next;
      if (stage.size.width > 0) hang(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
