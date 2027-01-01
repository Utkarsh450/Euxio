import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { joinDrops, newDrop, runDrop, type Drop } from './foggy-window.drops';
import { cover, newSheet, paintFog } from './foggy-window.glass';

export interface FoggySettings {
  src: string;
  brush: number;
  heal: number;
  drops: boolean;
}

/** The wiped places are kept at half the size. They are soft anyway. */
const SHARE = 0.5;
/** The fog comes back in small steps, because a canvas cannot fade less than this at once. */
const HEAL_STEP = 0.05;
const MOST_DROPS = 40;
const DROP_EVERY = 2.6;

export function createFoggyWindow({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<FoggySettings>) {
  const image = host.querySelector('img');
  if (!image) return null;
  let settings = first;
  let fog: HTMLCanvasElement | null = null;
  let wiped = newSheet({ width: 1, height: 1 });
  let drops: Drop[] = [];
  let hand: Spot | null = null;
  let healing = 0;
  /** Seconds since the glass was touched by a hand or by water. */
  let calm = Infinity;
  let nextDrop = 0.6;
  let done = false;

  function wipe(from: Spot, to: Spot, width: number, strength = 1) {
    const { pen } = wiped;
    if (!pen) return;
    pen.globalAlpha = strength;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    // A soft edge around a clear middle.
    for (const [wide, alpha] of [
      [1, 0.35],
      [0.86, 0.5],
      [0.72, 1],
    ] as const) {
      pen.globalAlpha = strength * alpha;
      pen.lineWidth = width * wide;
      pen.beginPath();
      pen.moveTo(from.x, from.y);
      pen.lineTo(to.x + 0.01, to.y);
      pen.stroke();
    }
    calm = 0;
  }

  function comeBack(seconds: number) {
    const { pen } = wiped;
    if (!pen || settings.heal <= 0 || !Number.isFinite(calm)) return false;
    healing += seconds;
    // Three times this is enough to be gone.
    const step = (settings.heal / 3) * HEAL_STEP;
    while (healing > step) {
      healing -= step;
      pen.save();
      pen.globalCompositeOperation = 'destination-out';
      pen.globalAlpha = HEAL_STEP;
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.fillRect(0, 0, wiped.canvas.width, wiped.canvas.height);
      pen.restore();
    }
    if (calm < settings.heal * 1.4) return true;
    pen.save();
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, wiped.canvas.width, wiped.canvas.height);
    pen.restore();
    calm = Infinity;
    return false;
  }

  /** The world stands on its head in a drop. */
  function drawDrop(pen: CanvasRenderingContext2D, { x, y, radius, speed }: Drop) {
    const long = 1 + Math.min(0.5, speed / 500);
    pen.save();
    pen.translate(x, y);
    pen.beginPath();
    pen.ellipse(0, 0, radius, radius * long, 0, 0, Math.PI * 2);
    pen.clip();
    pen.save();
    pen.scale(-1, -1);
    const small = radius * 3.4;
    pen.translate(-small / 2, -small / 2);
    if (image) cover(pen, image, { width: small, height: small });
    pen.restore();
    const light = pen.createLinearGradient(0, -radius * long, 0, radius * long);
    light.addColorStop(0, 'rgb(20 40 70 / 0.22)');
    light.addColorStop(0.5, 'rgb(0 0 0 / 0)');
    light.addColorStop(1, 'rgb(255 255 255 / 0.55)');
    pen.fillStyle = light;
    pen.fillRect(-radius, -radius * long, radius * 2, radius * long * 2);
    pen.fillStyle = 'rgb(255 255 255 / 0.9)';
    pen.beginPath();
    pen.arc(-radius * 0.35, -radius * 0.42, radius * 0.17, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }

  function runWater(size: { width: number; height: number }, seconds: number) {
    if (settings.drops && !still) {
      nextDrop -= seconds;
      if (nextDrop <= 0 && drops.length < MOST_DROPS) {
        nextDrop = DROP_EVERY * (0.5 + Math.random());
        const [x, y] = [Math.random() * size.width, Math.random() * size.height * 0.6];
        drops.push(newDrop(x, y, 3.5 + Math.random() * 3.5));
      }
    }
    drops = joinDrops(drops).filter((drop) => {
      const from = { x: drop.x, y: drop.y };
      const there = runDrop(drop, size.height, seconds, Math.random);
      if (drop.y > from.y + 0.01) wipe(from, drop, drop.radius * 2, 0.8);
      return there;
    });
    return drops.length > 0;
  }

  function prepare() {
    if (!stage || !image?.naturalWidth || stage.size.width === 0) return;
    const { size } = stage;
    fog = paintFog(image, size, Math.min(2, window.devicePixelRatio));
    wiped = newSheet({ width: size.width * SHARE, height: size.height * SHARE });
    wiped.pen?.scale(SHARE, SHARE);
    calm = Infinity;
    drops = drops.filter(({ x }) => x < size.width);
  }

  const stage = createCanvasStage(host, canvas, {
    resized: prepare,
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      pen.clearRect(0, 0, size.width, size.height);
      if (!fog) return false;
      calm += seconds;
      const water = runWater(size, seconds);
      const foggier = comeBack(seconds);
      pen.drawImage(fog, 0, 0, size.width, size.height);
      pen.globalCompositeOperation = 'destination-out';
      pen.drawImage(wiped.canvas, 0, 0, size.width, size.height);
      pen.globalCompositeOperation = 'source-over';
      for (const drop of drops) drawDrop(pen, drop);
      if (!done) {
        done = true;
        host.dataset['foggy'] = '';
      }
      return !still && (settings.drops || water || foggier);
    },
  });
  if (!stage) return null;
  const { signal } = stage;
  image.addEventListener(
    'load',
    () => {
      prepare();
      stage.wake();
    },
    { signal },
  );

  const drip = ({ x, y }: Spot, chance: number) => {
    if (!settings.drops || drops.length >= MOST_DROPS || Math.random() > chance) return;
    const side = (Math.random() - 0.5) * settings.brush * 0.7;
    drops.push(newDrop(x + side, y + settings.brush * 0.42, 2.6 + Math.random() * 3.2));
  };
  host.addEventListener(
    'pointermove',
    (event) => {
      const next = stage.placeOf(event);
      // A finger always wipes. A mouse does too, without pressing.
      if (hand) {
        wipe(hand, next, settings.brush);
        drip(next, Math.hypot(next.x - hand.x, next.y - hand.y) / 260);
      }
      hand = next;
      stage.wake();
    },
    { signal, passive: true },
  );
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      const place = stage.placeOf(event);
      hand = place;
      wipe(place, place, settings.brush * 1.9);
      for (const chance of [1, 1, 0.6]) if (!still) drip(place, chance);
      stage.wake();
    },
    { signal, passive: true },
  );
  const leave = () => {
    hand = null;
  };
  host.addEventListener('pointerleave', leave, { signal });
  host.addEventListener('pointercancel', leave, { signal });

  return {
    change(next: FoggySettings) {
      settings = next;
      stage.wake();
    },
    destroy() {
      delete host.dataset['foggy'];
      stage.destroy();
    },
  };
}
