import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { near } from '@/registry/core/stage-loop';
import { clampLevel, radiusAt, shapes, type Shape } from './voice-threads.shape';
import type { VoiceState } from './voice-threads.types';

export interface VoiceSettings {
  state: VoiceState;
  level?: (() => number) | undefined;
  colors?: readonly string[] | undefined;
  threads: number;
}

const POINTS = 96;
const keys = ['size', 'wide', 'small', 'twist', 'turn', 'voice'] as const;

export function createVoiceThreads({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<VoiceSettings>) {
  let settings = first;
  const now: Shape = { ...shapes[first.state] };
  let time = 0;
  let turned = 0;
  let loud = 0;
  const hand = { x: 0, y: 0, there: 0, wanted: 0 };

  function step(seconds: number) {
    const goal = shapes[settings.state];
    for (const key of keys) now[key] = still ? goal[key] : near(now[key], goal[key], seconds, 5);
    const heard = goal.voice > 0 ? clampLevel(settings.level?.() ?? 0) : 0;
    // Up at once, and slowly down again, as a voice sounds.
    loud = near(loud, still ? 0 : heard, seconds, heard > loud ? 26 : 8);
    hand.there = near(hand.there, still ? 0 : hand.wanted, seconds, 7);
    time += seconds;
    turned += seconds * now.turn * Math.PI * 2;
  }

  const stage = createCanvasStage(host, canvas, {
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      step(still ? 0 : seconds);
      const [x, y] = [size.width / 2, size.height / 2];
      const reach = Math.min(size.width, size.height) / 2;
      pen.clearRect(0, 0, size.width, size.height);
      const color = pen.createLinearGradient(
        x - reach * 0.7,
        y - reach * 0.7,
        x + reach * 0.7,
        y + reach * 0.7,
      );
      const colors = settings.colors?.length ? settings.colors : [stage.ink()];
      colors.forEach((one, at) => {
        color.addColorStop(at / Math.max(1, colors.length - 1), one);
      });
      pen.strokeStyle = color;
      pen.lineWidth = 1;
      pen.lineJoin = 'round';
      for (let thread = 0; thread < settings.threads; thread += 1) {
        const part = settings.threads > 1 ? thread / (settings.threads - 1) : 0.5;
        // The threads in the middle carry the shape, those outside are its shine.
        pen.globalAlpha = 0.2 + 0.62 * Math.sin(part * Math.PI) ** 2;
        pen.beginPath();
        for (let point = 0; point < POINTS; point += 1) {
          const angle = (point / POINTS) * Math.PI * 2;
          const radius = radiusAt(angle, part, time, loud, now) * reach;
          let toX = Math.cos(angle + turned) * radius;
          let toY = Math.sin(angle + turned) * radius;
          if (hand.there > 0.01) {
            // The threads make room for a finger.
            const [awayX, awayY] = [toX - hand.x, toY - hand.y];
            const away = Math.hypot(awayX, awayY) || 1;
            const push = hand.there * reach * 0.13 * Math.exp(-((away / (reach * 0.24)) ** 2));
            toX += (awayX / away) * push;
            toY += (awayY / away) * push;
          }
          pen.lineTo(x + toX, y + toY);
        }
        pen.closePath();
        pen.stroke();
      }
      pen.globalAlpha = 1;
      return !still;
    },
  });
  if (!stage) return null;
  const { signal } = stage;
  const follow = (event: PointerEvent) => {
    const place = stage.placeOf(event);
    hand.x = place.x - stage.size.width / 2;
    hand.y = place.y - stage.size.height / 2;
    hand.wanted = 1;
  };
  const leave = () => {
    hand.wanted = 0;
  };
  host.addEventListener('pointermove', follow, { signal });
  host.addEventListener('pointerdown', follow, { signal });
  host.addEventListener('pointerleave', leave, { signal });
  host.addEventListener('pointercancel', leave, { signal });

  return {
    change(next: VoiceSettings) {
      settings = next;
      stage.wake();
    },
    destroy: () => stage.destroy(),
  };
}
