import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import {
  sewSequins,
  strokeSequins,
  turnSequin,
  waveSequins,
  type Sequin,
} from './sequin-wall.grid';
import { paintShades, readText, SHADES } from './sequin-wall.paint';

export interface SequinSettings {
  front: string;
  back: string;
  text: string;
  size: number;
  shimmer: boolean;
}

/** Pixels a second. */
const WAVE = 1100;
/** While only the light wanders, half of the pictures are enough. */
const CALM = 1 / 32;

export function createSequinWall({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<SequinSettings>) {
  let settings = first;
  let sequins: Sequin[] = [];
  let faces: HTMLCanvasElement[][] = [];
  let time = 0;
  /** Seconds that were not drawn yet, and whether something moved in the last picture. */
  let waited = 0;
  let wasMoving = true;
  let hand: Spot | null = null;
  /** Where the light is. It follows the hand slowly. */
  const lamp = { x: 0, y: 0, power: 0 };

  const radius = () => settings.size * 0.6;

  function sew(width: number, height: number) {
    const pixel = Math.min(2, window.devicePixelRatio);
    faces = [settings.front, settings.back].map((color) => paintShades(color, radius() * pixel));
    sequins = sewSequins(
      width,
      height,
      settings.size,
      readText(settings.text, host, width, height),
    );
  }

  /** From 0 to 1: a slow band of light, the hand, and the sequin's own way of hanging. */
  function lightOn({ x, y, angle, grain }: Sequin) {
    const band = Math.sin(x * 0.009 + y * 0.014 - time * 0.9 + grain * 0.9);
    const far = Math.hypot(x - lamp.x, y - lamp.y);
    const near = lamp.power * Math.exp(-(far * far) / 16_000);
    const glint = band > 0.93 && grain > 0.45 ? 0.35 : 0;
    return 0.42 + band * 0.13 + grain * 0.1 + near * 0.3 + glint + Math.sin(angle) * 0.4;
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && sew(stage.size.width, stage.size.height),
    paint(passed) {
      if (!stage) return false;
      const { pen, size } = stage;
      waited += passed;
      const isCalm = passed > 0 && !hand && !wasMoving;
      if (isCalm && settings.shimmer && waited < CALM) return true;
      const seconds = waited;
      waited = 0;
      if (settings.shimmer && !still) time += seconds;
      const follow = 1 - Math.exp(-seconds * 7);
      if (hand) {
        lamp.x += (hand.x - lamp.x) * follow;
        lamp.y += (hand.y - lamp.y) * follow;
      }
      const power = hand ? 1 : 0;
      lamp.power += (power - lamp.power) * follow;
      if (Math.abs(power - lamp.power) < 0.01) lamp.power = power;
      let moving = lamp.power !== power;
      if (hand && Math.hypot(hand.x - lamp.x, hand.y - lamp.y) > 0.5) moving = true;

      pen.clearRect(0, 0, size.width, size.height);
      const round = radius();
      // From below, so every row lies on the one under it.
      for (const sequin of sequins.toReversed()) {
        if (turnSequin(sequin, seconds)) moving = true;
        const flat = Math.cos(sequin.angle);
        const shade = Math.round(Math.max(0, Math.min(1, lightOn(sequin))) * (SHADES - 1));
        const face = faces[flat >= 0 ? 0 : 1]?.[shade];
        if (!face) continue;
        const high = round * Math.max(0.08, Math.abs(flat));
        pen.drawImage(face, sequin.x - round, sequin.y - high, round * 2, high * 2);
      }
      wasMoving = moving;
      return !still && (settings.shimmer || moving);
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        const next = stage.placeOf(event);
        if (hand && strokeSequins(sequins, hand, next, settings.size * 1.7) > 3) playSound('tick');
        if (!hand) Object.assign(lamp, next);
        hand = next;
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'click',
      (event) => {
        const box = host.getBoundingClientRect();
        wasMoving = true;
        waveSequins(sequins, { x: event.clientX - box.left, y: event.clientY - box.top }, WAVE);
        playSound('whoosh');
        stage.wake();
      },
      { signal },
    );
    const leave = () => {
      hand = null;
      stage.wake();
    };
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }
  // The text is read again once its font has arrived.
  void document.fonts?.ready.then(() => {
    if (signal.aborted || stage.size.width === 0) return;
    sew(stage.size.width, stage.size.height);
    stage.wake();
  });

  return {
    change(next: SequinSettings) {
      const same = { ...next, shimmer: settings.shimmer };
      const sewn = JSON.stringify(same) === JSON.stringify(settings);
      settings = next;
      if (!sewn && stage.size.width > 0) sew(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
