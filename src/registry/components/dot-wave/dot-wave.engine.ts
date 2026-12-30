import { rgbOf, type Rgb } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { frontAt, LASTS, rimGlow, swell } from './dot-wave.front';

export interface WaveSettings {
  colors: readonly string[];
  gap: number;
  speed: number;
  /** A wave has crossed the card, so everything below its layer can go. */
  onCrossed: (key: number) => void;
}

interface Wave {
  key: number;
  layer: HTMLElement;
  x: number;
  y: number;
  time: number;
  crossed: boolean;
}

export type WaveEngine = NonNullable<ReturnType<typeof createDotWave>>;

const mixed = (colors: readonly Rgb[], part: number) => {
  const place = Math.min(0.999, Math.max(0, part)) * (colors.length - 1);
  const from = colors[Math.floor(place)] ?? [0, 0, 0];
  const to = colors[Math.floor(place) + 1] ?? from;
  const share = place - Math.floor(place);
  return `rgb(${from.map((value, i) => Math.round((value + ((to[i] ?? value) - value) * share) * 255)).join(' ')})`;
};

/** Dots that swell where the wave passes. In front of it lies the old content, behind it the new. */
export function createDotWave({ host, canvas, settings: first }: EngineParts<WaveSettings>) {
  let settings = first;
  let colors = settings.colors.map(rgbOf);
  let waves: Wave[] = [];
  const stage = createCanvasStage(host, canvas, { paint });
  if (!stage) return null;
  const { pen, size } = stage;

  const reachOf = ({ x, y }: Wave) =>
    Math.hypot(Math.max(x, size.width - x), Math.max(y, size.height - y));

  /** Each layer shows inside its own wave, and outside of the next one. */
  function cut() {
    const seen = new Map<HTMLElement, string[]>();
    const add = (layer: HTMLElement, mask: string) =>
      seen.set(layer, [...(seen.get(layer) ?? []), mask]);
    for (const wave of waves) {
      if (wave.crossed) continue;
      const far = Math.round(frontAt(wave.time) * reachOf(wave) * 10) / 10;
      const at = `circle at ${wave.x}px ${wave.y}px`;
      add(wave.layer, `radial-gradient(${at}, black ${far}px, transparent ${far + 1}px)`);
      const below = wave.layer.previousElementSibling;
      if (below instanceof HTMLElement && below.dataset['layer'] !== undefined) {
        add(below, `radial-gradient(${at}, transparent ${far}px, black ${far + 1}px)`);
      }
    }
    for (const layer of host.querySelectorAll<HTMLElement>('[data-layer]')) {
      const masks = seen.get(layer);
      layer.style.maskImage = masks?.join(', ') ?? '';
      layer.style.maskComposite = masks ? 'intersect' : '';
    }
  }

  function dots(wave: Wave) {
    const { gap } = settings;
    const reach = reachOf(wave);
    const front = frontAt(wave.time);
    for (let y = gap / 2; y < size.height; y += gap) {
      for (let x = gap / 2; x < size.width; x += gap) {
        const far = Math.hypot(x - wave.x, y - wave.y) / reach;
        const rim = Math.min(x, y, size.width - x, size.height - y);
        const wide = Math.max(swell(far - front), rimGlow(rim, front - far, wave.time));
        if (wide < 0.06) continue;
        // The color changes along the way and around it, so no two edges look alike.
        const turn = Math.sin(Math.atan2(y - wave.y, x - wave.x) * 2 + far * 3) * 0.16;
        pen.fillStyle = mixed(colors, far * 0.85 + turn + 0.08);
        pen.beginPath();
        pen.arc(x, y, wide * gap * 0.62, 0, Math.PI * 2);
        pen.fill();
      }
    }
  }

  function paint(seconds: number): boolean {
    pen.clearRect(0, 0, size.width, size.height);
    for (const wave of waves) {
      wave.time += seconds * settings.speed;
      dots(wave);
      if (wave.crossed || frontAt(wave.time) < 1.02) continue;
      wave.crossed = true;
      settings.onCrossed(wave.key);
    }
    waves = waves.filter(({ time }) => time < LASTS);
    cut();
    return waves.length > 0;
  }

  return {
    change(next: WaveSettings) {
      settings = next;
      colors = next.colors.map(rgbOf);
    },
    /** Call it before the browser paints, or the new content flashes. */
    run(key: number, layer: HTMLElement, x: number, y: number) {
      waves.push({ key, layer, x, y, time: 0, crossed: false });
      cut();
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
