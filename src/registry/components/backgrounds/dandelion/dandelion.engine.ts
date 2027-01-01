import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import {
  float,
  headOf,
  newFlower,
  newSeeds,
  release,
  REST,
  sway,
  type Flower,
  type Point,
} from './dandelion.motion';

export interface DandelionSettings {
  color: string;
  flowers: number;
  size: number;
  wind: number;
}

const HAIRS = 9;
/** The seeds are painted in groups from the far side of the ball to the near one. */
const LAYERS = 4;
/** A hand faster than this, in pixels a second, takes seeds along. */
const GUST = 520;

const shade = (color: string, alpha: number) =>
  `rgb(${rgbOf(color)
    .map((part) => Math.round(part * 255))
    .join(' ')} / ${alpha})`;

/** One seed: its stalk and its fan of hairs go to one path, its heart to another. */
function drawSeed(hairs: Path2D, hearts: Path2D, end: Point, angle: number, long: number) {
  // The stalk points from the heart to the fan.
  const [upX, upY] = [Math.sin(angle), -Math.cos(angle)];
  const top = { x: end.x + upX * long, y: end.y + upY * long };
  hairs.moveTo(end.x, end.y);
  hairs.lineTo(top.x, top.y);
  for (let hair = 0; hair < HAIRS; hair += 1) {
    const turn = angle + (hair / (HAIRS - 1) - 0.5) * 2.3;
    const reach = long * (0.5 + 0.12 * Math.cos((hair / (HAIRS - 1) - 0.5) * 3));
    hairs.moveTo(top.x, top.y);
    hairs.lineTo(top.x + Math.sin(turn) * reach, top.y - Math.cos(turn) * reach);
  }
  hearts.moveTo(end.x, end.y);
  hearts.lineTo(end.x - upX * long * 0.24, end.y - upY * long * 0.24);
}

export function createDandelion({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<DandelionSettings>) {
  let settings = first;
  let flowers: Flower[] = [];
  let time = 0;
  let hand: (Spot & { time: number; speedX: number; speedY: number }) | null = null;
  let breath: (Spot & { id: number; age: number }) | null = null;

  function plant(width: number, height: number) {
    flowers = Array.from({ length: settings.flowers }, (_, at) => {
      const flower = newFlower(at, width, height, settings.size);
      const old = flowers[at];
      return old ? { ...flower, seeds: old.seeds, bend: old.bend, bare: old.bare } : flower;
    });
  }

  /** Takes the seeds around a place along. Returns how many. */
  function blow(place: Spot, reach: number, force: Point, floor: number, part: number): number {
    let gone = 0;
    for (const flower of flowers) {
      const head = headOf(flower, floor);
      for (const seed of flower.seeds) {
        if (seed.flight || seed.grown < 1 || Math.random() > part) continue;
        const at = {
          x: head.x + seed.onX * flower.radius * 0.4,
          y: head.y + seed.onY * flower.radius * 0.4,
        };
        const x = at.x + seed.onX * flower.radius * 0.5 - place.x;
        const y = at.y + seed.onY * flower.radius * 0.5 - place.y;
        const far = Math.hypot(x, y);
        if (far > reach) continue;
        const away = { x: (x / (far || 1)) * 170, y: (y / (far || 1)) * 170 };
        release(seed, at, { x: force.x + away.x, y: force.y + away.y }, Math.random);
        gone += 1;
      }
    }
    return gone;
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && plant(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      time += seconds;
      let moving = settings.wind > 0 || breath !== null;
      if (hand) {
        const slower = Math.exp(-seconds * 5);
        hand.speedX *= slower;
        hand.speedY *= slower;
      }
      if (breath) {
        breath.age += seconds;
        blow(breath, 90 + breath.age * 190, { x: 60, y: -40 }, size.height, seconds * 5);
      }

      const text = ink();
      const night = rgbOf(text)[1] > 0.5;
      const hairs = Array.from({ length: LAYERS + 1 }, () => new Path2D());
      const hearts = Array.from({ length: LAYERS + 1 }, () => new Path2D());
      pen.clearRect(0, 0, size.width, size.height);
      pen.lineCap = 'round';

      for (const flower of flowers) {
        const head = headOf(flower, size.height);
        let push = Math.sin(time * 0.9 + flower.own) * 13 * settings.wind + 6 * settings.wind;
        const gust = breath ?? hand;
        if (gust) {
          const x = head.x - gust.x;
          const near = Math.exp(-((Math.hypot(x, head.y - gust.y) / 210) ** 2));
          push += breath ? Math.sign(x || 1) * 90 * near : (hand?.speedX ?? 0) * 0.16 * near;
        }
        if (!still && sway(flower, push, seconds)) moving = true;
        const { x, y } = headOf(flower, size.height);
        const { radius, rootX } = flower;

        pen.strokeStyle = night ? '#6f9a5b' : '#7fa765';
        pen.lineWidth = Math.max(1.6, radius * 0.055);
        pen.beginPath();
        pen.moveTo(rootX, size.height + 4);
        pen.quadraticCurveTo(rootX + flower.bend * 0.1, size.height - flower.height * 0.55, x, y);
        pen.stroke();
        pen.fillStyle = night ? '#a48d6b' : '#b59a72';
        pen.beginPath();
        pen.arc(x, y, radius * 0.13, 0, Math.PI * 2);
        pen.fill();

        let sitting = 0;
        for (const seed of flower.seeds) {
          if (seed.flight) {
            if (!still) float(seed, settings.wind, time, seconds);
            const { x: seedX, y: seedY, angle } = seed.flight;
            const out =
              seedX < -60 || seedX > size.width + 60 || seedY < -60 || seedY > size.height + 60;
            if (out) {
              seed.flight = null;
              seed.grown = 0;
            } else {
              moving = true;
              const last = LAYERS;
              const [hair, heart] = [hairs[last], hearts[last]];
              if (hair && heart) drawSeed(hair, heart, seed.flight, angle, radius * 0.42);
            }
            continue;
          }
          if (seed.grown === 0) continue;
          sitting += 1;
          if (seed.grown < 1) {
            seed.grown = Math.min(1, seed.grown + seconds * 1.1);
            moving = true;
          }
          const layer = Math.min(LAYERS - 1, Math.floor(((seed.near + 1) / 2) * LAYERS));
          const [hair, heart] = [hairs[layer], hearts[layer]];
          if (!hair || !heart) continue;
          const angle = Math.atan2(seed.onY, seed.onX) + Math.PI / 2;
          const flat = Math.hypot(seed.onX, seed.onY);
          const start = {
            x: x + seed.onX * radius * 0.26,
            y: y + seed.onY * radius * 0.26,
          };
          drawSeed(
            hair,
            heart,
            start,
            angle,
            radius * (0.16 + 0.34 * flat) * (0.2 + 0.8 * seed.grown),
          );
        }
        // New seeds grow once the old ones have left.
        if (sitting === 0) {
          flower.bare += seconds;
          moving = true;
          if (flower.bare > REST && flower.seeds.every(({ flight }) => !flight)) {
            flower.seeds = newSeeds().map((seed) => ({ ...seed, grown: 0.01 }));
            flower.bare = 0;
          }
        }
      }

      for (const [at, path] of hairs.entries()) {
        const part = at / LAYERS;
        pen.strokeStyle = shade(text, (night ? 0.2 : 0.16) + part * (night ? 0.4 : 0.3));
        pen.lineWidth = 0.7 + part * 0.25;
        pen.stroke(path);
      }
      for (const [at, path] of hearts.entries()) {
        pen.strokeStyle = shade(settings.color, 0.35 + (at / LAYERS) * 0.6);
        pen.lineWidth = 2.3;
        pen.stroke(path);
      }
      if (breath) {
        pen.lineWidth = 1.5;
        for (const late of [0, 0.35, 0.7]) {
          const part = (breath.age * 0.8 + late) % 1;
          pen.strokeStyle = shade(text, 0.22 * (1 - part));
          pen.beginPath();
          pen.arc(breath.x, breath.y, 20 + part * 90, 0, Math.PI * 2);
          pen.stroke();
        }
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
        const place = stage.placeOf(event);
        const lasted = hand ? Math.max(0.004, (event.timeStamp - hand.time) / 1000) : 1;
        const quick = hand && lasted < 0.2;
        const speedX = quick && hand ? (place.x - hand.x) / lasted : 0;
        const speedY = quick && hand ? (place.y - hand.y) / lasted : 0;
        hand = {
          ...place,
          time: event.timeStamp,
          speedX: Math.max(-1600, Math.min(1600, speedX)),
          speedY: Math.max(-1600, Math.min(1600, speedY)),
        };
        if (breath?.id === event.pointerId) Object.assign(breath, place);
        if (Math.hypot(speedX, speedY) > GUST) {
          const force = { x: hand.speedX * 0.16, y: hand.speedY * 0.16 };
          blow(place, 46, force, stage.size.height, 0.5);
        }
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || breath) return;
        const place = stage.placeOf(event);
        breath = { ...place, id: event.pointerId, age: 0 };
        blow(place, 90, { x: 60, y: -40 }, stage.size.height, 0.7);
        playSound('whoosh');
        stage.wake();
      },
      { signal, passive: true },
    );
    const stop = (event: PointerEvent) => {
      if (breath?.id === event.pointerId) breath = null;
    };
    window.addEventListener('pointerup', stop, { signal });
    window.addEventListener('pointercancel', stop, { signal });
    host.addEventListener(
      'pointerleave',
      () => {
        hand = null;
      },
      { signal },
    );
  }

  return {
    change(next: DandelionSettings) {
      settings = next;
      if (stage.size.width > 0) plant(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
