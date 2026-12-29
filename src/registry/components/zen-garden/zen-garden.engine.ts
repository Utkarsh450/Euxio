import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import {
  newStone,
  stoneAt,
  teethOf,
  tow,
  type Rake,
  type Spot,
  type Stone,
} from './zen-garden.motion';
import { grain, groove, paintRake, paintStone, ringAround, sandOf } from './zen-garden.painter';

export interface GardenSettings {
  sand: string;
  teeth: number;
  gap: number;
}

const RINGS = 5;
/** Seconds a stone falls, and seconds between two rings around it. */
const FALL = 0.22;
const RING = 0.09;
const MOST_STONES = 14;

export function createZenGarden({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<GardenSettings>) {
  // The lines stay here, so only new ones have to be drawn.
  const ground = document.createElement('canvas');
  const sheet = ground.getContext('2d');
  if (!sheet) return null;
  let settings = first;
  let sand = sandOf(first.sand);
  let stones: Stone[] = [];
  let fresh: { stone: Stone; age: number; ring: number }[] = [];
  let rake: Rake | null = null;
  let press: (Spot & { id: number }) | null = null;
  /** How clearly the rake can be seen. */
  let shown = 0;
  let near = false;

  function prepare(width: number, height: number) {
    if (!sheet) return;
    const pixel = Math.min(2, window.devicePixelRatio);
    ground.width = Math.round(width * pixel);
    ground.height = Math.round(height * pixel);
    sheet.setTransform(pixel, 0, 0, pixel, 0, 0);
    sheet.fillStyle = sand.base;
    sheet.fillRect(0, 0, width, height);
    grain(sheet, width, height, sand);
    // Somebody has already raked it, in long quiet waves.
    const { gap } = settings;
    for (let line = -3; line * gap < height + 60; line += 1) {
      const path = new Path2D();
      for (let x = -10; x <= width + 10; x += 12) {
        const wave = Math.sin(x / 190 + line * 0.012) * 20 + Math.sin(x / 83) * 5;
        path.lineTo(x, line * gap + wave);
      }
      groove(sheet, path, sand, gap, false);
    }
    if (stones.length === 0) {
      const spots = [
        [0.16, 0.3, 30],
        [0.215, 0.42, 17],
        [0.84, 0.7, 36],
      ] as const;
      stones = spots.map(([x, y, size]) =>
        newStone({ x: width * x, y: height * y }, size, Math.random),
      );
    }
    fresh = [];
    for (const stone of stones) {
      for (let ring = RINGS - 1; ring >= 0; ring -= 1) {
        groove(sheet, ringAround(stone, ring, gap), sand, gap);
      }
    }
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && prepare(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      for (const one of fresh) {
        one.age += seconds;
        const due = Math.min(RINGS, Math.floor((one.age - FALL) / RING));
        for (; one.ring < due; one.ring += 1) {
          groove(sheet, ringAround(one.stone, one.ring, settings.gap), sand, settings.gap);
        }
      }
      const goal = near && rake ? 1 : 0;
      shown += (goal - shown) * (1 - Math.exp(-seconds * 12));
      if (Math.abs(goal - shown) < 0.01) shown = goal;

      pen.globalAlpha = 1;
      pen.drawImage(ground, 0, 0, size.width, size.height);
      for (const stone of stones) {
        const age = fresh.find((one) => one.stone === stone)?.age ?? FALL;
        paintStone(pen, stone, (1 - Math.min(1, age / FALL)) ** 2);
      }
      if (rake && shown > 0) {
        pen.globalAlpha = shown;
        paintRake(pen, rake, settings.teeth, settings.gap);
        pen.globalAlpha = 1;
      }
      if (rgbOf(ink())[1] > 0.5) {
        // Moonlight: darker and bluer, but with all its contrast.
        pen.globalCompositeOperation = 'multiply';
        pen.fillStyle = '#4d5677';
        pen.fillRect(0, 0, size.width, size.height);
        pen.globalCompositeOperation = 'source-over';
      }
      fresh = fresh.filter(({ ring }) => ring < RINGS);
      return fresh.length > 0 || shown !== goal;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  function pull(hand: Spot) {
    if (!sheet) return;
    const { teeth, gap } = settings;
    if (!rake) {
      rake = { ...hand, angle: 0 };
      return;
    }
    const way = tow(rake, hand);
    if (way.length === 0) return;
    const lines = teethOf(rake, teeth, gap).map(({ x, y }) => {
      const path = new Path2D();
      path.moveTo(x, y);
      return path;
    });
    for (const place of way) {
      for (const [at, { x, y }] of teethOf(place, teeth, gap).entries()) lines[at]?.lineTo(x, y);
    }
    for (const line of lines) groove(sheet, line, sand, gap);
    rake = way.at(-1) ?? rake;
  }

  host.addEventListener(
    'pointermove',
    (event) => {
      near = true;
      // Every place in between too, so a fast hand draws no corners.
      const all = event.getCoalescedEvents?.() ?? [];
      for (const one of all.length > 0 ? all : [event]) pull(stage.placeOf(one));
      stage.wake();
    },
    { signal, passive: true },
  );
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      press = { ...stage.placeOf(event), id: event.pointerId };
      if (event.pointerType === 'touch') rake = null;
    },
    { signal, passive: true },
  );
  host.addEventListener(
    'pointerup',
    (event) => {
      if (press?.id !== event.pointerId) return;
      const place = stage.placeOf(event);
      const moved = Math.hypot(place.x - press.x, place.y - press.y);
      press = null;
      if (moved > 8) return;
      const old = stoneAt(stones, place);
      if (old) {
        stones = stones.filter((stone) => stone !== old);
        fresh = fresh.filter(({ stone }) => stone !== old);
        playSound('pop');
      } else {
        const stone = newStone(place, 16 + Math.random() * 20, Math.random);
        stones = [...stones, stone].slice(-MOST_STONES);
        fresh.push({ stone, age: still ? FALL + RING * RINGS : 0, ring: 0 });
        playSound('drop');
      }
      stage.wake();
    },
    { signal },
  );
  const leave = () => {
    near = false;
    press = null;
    rake = shown > 0 ? rake : null;
    stage.wake();
  };
  host.addEventListener('pointerleave', leave, { signal });
  host.addEventListener('pointercancel', leave, { signal });
  host.addEventListener(
    'pointerenter',
    () => {
      // It is set down where the hand comes in, without a line from the last place.
      rake = null;
    },
    { signal },
  );

  return {
    change(next: GardenSettings) {
      const same = next.sand === settings.sand && next.gap === settings.gap;
      settings = next;
      sand = sandOf(next.sand);
      if (!same && stage.size.width > 0) prepare(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
