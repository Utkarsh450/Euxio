import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { newKoi, swim, type Koi } from './koi-pond.motion';
import { paintKoi, type Coat } from './koi-pond.painter';

export interface PondSettings {
  water: string;
  colors: readonly string[];
  fish: number;
  size: number;
  speed: number;
}

const RING = 1.9;
const MOST_FOOD = 24;
const patterns: Coat['marks'][] = [
  [
    { from: 0, to: 2, side: 0 },
    { from: 4, to: 7, side: 1 },
    { from: 9, to: 11, side: -1 },
  ],
  [
    { from: 1, to: 5, side: -1 },
    { from: 7, to: 10, side: 1 },
  ],
  [{ from: 0, to: 13, side: 1 }],
  [
    { from: 2, to: 4, side: 1 },
    { from: 5, to: 9, side: -1 },
    { from: 11, to: 12, side: 0 },
  ],
];

const mix = (color: string, alpha: number) =>
  `rgb(${rgbOf(color)
    .map((part) => Math.round(part * 255))
    .join(' ')} / ${alpha})`;

export function createKoiPond({ host, canvas, settings: first, still }: EngineParts<PondSettings>) {
  let settings = first;
  let school: Koi[] = [];
  let coats: Coat[] = [];
  let food: (Spot & { size: number })[] = [];
  let rings: (Spot & { age: number; wide: number })[] = [];
  let hand: Spot | null = null;
  let time = 0;

  function stock(width: number, height: number) {
    const pond = { width, height };
    const inside = ({ spine }: Koi) => {
      const nose = spine[0];
      return nose && nose.x < width + 80 && nose.y < height + 80;
    };
    school = Array.from({ length: settings.fish }, (_, at) => {
      const koi = school[at];
      return koi && inside(koi) ? koi : newKoi(pond, Math.random);
    });
    coats = school.map((_, at) => {
      const color = settings.colors[at % settings.colors.length] ?? '#f2682a';
      const plain = at % 5 === 2;
      return {
        body: plain ? color : '#fffaf2',
        spots: plain ? mix('#ffffff', 0.22) : color,
        fins: plain ? mix(color, 0.62) : 'rgb(255 247 238 / 0.72)',
        marks: patterns[at % patterns.length] ?? [],
      };
    });
  }

  const splash = ({ x, y }: Spot, wide: number) => {
    rings.push({ x, y, wide, age: 0 });
    rings = rings.slice(-30);
  };

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && stock(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      const gap = 6.4 * settings.size;
      const step = still ? 0 : seconds * settings.speed;
      time += step;
      for (const koi of school) {
        const nose = koi.spine[0];
        if (!nose) continue;
        // The nearest pellet. Without one, a hand makes the closer fish curious.
        const best = food.toSorted(
          (one, two) =>
            Math.hypot(one.x - nose.x, one.y - nose.y) - Math.hypot(two.x - nose.x, two.y - nose.y),
        )[0];
        const curious = hand && Math.hypot(hand.x - nose.x, hand.y - nose.y) < 260 && koi.own > 0.3;
        if (!best && curious && hand) {
          // Around the hand, not onto it.
          const turn = time * 0.7 + koi.own * Math.PI * 2;
          koi.goal = { x: hand.x + Math.cos(turn) * 95, y: hand.y + Math.sin(turn) * 95 };
        }
        swim(koi, school, best ?? null, size, gap, step, Math.random);
        if (best && Math.hypot(best.x - nose.x, best.y - nose.y) < gap * 2) {
          food = food.filter((pellet) => pellet !== best);
          splash(best, 34);
          playSound('drop');
        }
      }
      for (const ring of rings) ring.age += seconds;
      rings = rings.filter(({ age }) => age < RING);

      const night = rgbOf(ink())[1] > 0.5;
      pen.clearRect(0, 0, size.width, size.height);
      const water = pen.createLinearGradient(0, 0, size.width * 0.4, size.height);
      water.addColorStop(0, mix(settings.water, night ? 0.24 : 0.3));
      water.addColorStop(1, mix(settings.water, night ? 0.42 : 0.62));
      pen.fillStyle = water;
      pen.fillRect(0, 0, size.width, size.height);
      for (const { x, y, size: wide } of food) {
        pen.fillStyle = '#9a5b2c';
        pen.beginPath();
        pen.arc(x, y, wide, 0, Math.PI * 2);
        pen.fill();
      }
      for (const [at, koi] of school.entries()) {
        const coat = coats[at];
        if (coat) paintKoi(pen, koi, coat, gap);
      }
      for (const { x, y, age, wide } of rings) {
        for (const late of [0, 0.22]) {
          const part = (age - late) / (RING - late);
          if (part <= 0) continue;
          pen.strokeStyle = `rgb(255 255 255 / ${0.75 * (1 - part) ** 1.6})`;
          pen.lineWidth = 2.2 * (1 - part) + 0.4;
          pen.beginPath();
          pen.arc(x, y, wide * (1 - (1 - part) ** 2.2), 0, Math.PI * 2);
          pen.stroke();
        }
      }
      return !still && (settings.speed > 0 || rings.length > 0);
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        hand = stage.placeOf(event);
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        const place = stage.placeOf(event);
        const pellets = Array.from({ length: 4 }, () => ({
          x: place.x + (Math.random() - 0.5) * 54,
          y: place.y + (Math.random() - 0.5) * 54,
          size: 2.4 + Math.random() * 1.4,
        }));
        food = [...food, ...pellets].slice(-MOST_FOOD);
        splash(place, 90);
        playSound('pop');
        stage.wake();
      },
      { signal, passive: true },
    );
    const leave = () => {
      hand = null;
    };
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(next: PondSettings) {
      settings = next;
      if (stage.size.width > 0) stock(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
