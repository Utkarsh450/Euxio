import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { hangThreads, newJelly, startle, swim, type Jelly, type Spot } from './jellyfish.motion';
import { paintJelly, paintSpecks, type Speck } from './jellyfish.paint';

export interface JellySettings {
  colors: readonly string[];
  count: number;
  size: number;
  speed: number;
}

const MOST_SPECKS = 90;

export function createJellyfish({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<JellySettings>) {
  let settings = first;
  let jellies: Jelly[] = [];
  let specks: Speck[] = [];
  let hand: Spot | null = null;
  let time = 0;
  const colorOf = (at: number) => settings.colors[at % settings.colors.length] ?? '#7c6bff';

  function fill() {
    if (!stage || stage.size.width === 0) return;
    jellies = jellies.slice(0, settings.count);
    while (jellies.length < settings.count) {
      const next = newJelly(stage.size, jellies.length, settings.size, Math.random);
      // One in each strip of the water, so there are no crowds and no holes.
      next.x = ((jellies.length + Math.random()) / settings.count) * stage.size.width;
      hangThreads(next, settings.size);
      jellies.push(next);
    }
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => {
      jellies = [];
      fill();
    },
    paint(passed) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      // Without motion no time passes, so every repaint gives the same picture.
      const seconds = still ? 0 : passed;
      time += seconds * settings.speed;
      if (seconds > 0) {
        for (const jelly of jellies) swim(jelly, size, hand, settings, time, seconds);
        const slower = Math.exp(-seconds * 1.8);
        for (const speck of specks) {
          speck.speedX *= slower;
          speck.speedY = speck.speedY * slower - 8 * seconds;
          speck.x += speck.speedX * seconds;
          speck.y += speck.speedY * seconds;
          speck.left -= seconds;
        }
        specks = specks.filter(({ left }) => left > 0);
      }
      const night = rgbOf(ink())[1] > 0.5;
      pen.clearRect(0, 0, size.width, size.height);
      for (const jelly of jellies.toSorted((left, right) => left.near - right.near)) {
        paintJelly(pen, jelly, colorOf(jelly.color), settings.size, night);
      }
      paintSpecks(pen, specks, colorOf, night);
      return !still;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    const leave = () => {
      hand = null;
    };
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
        const spot = stage.placeOf(event);
        for (const jelly of jellies) startle(jelly, spot);
        for (let at = 0; at < 16; at += 1) {
          const way = Math.random() * Math.PI * 2;
          const speed = 40 + Math.random() * 170;
          const [speedX, speedY] = [Math.cos(way) * speed, Math.sin(way) * speed];
          specks.push({ ...spot, speedX, speedY, left: 0.8 + Math.random() * 1.4, color: at });
        }
        specks = specks.slice(-MOST_SPECKS);
        playSound('drop');
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerup',
      (event) => {
        if (event.pointerType !== 'mouse') leave();
      },
      { signal },
    );
    host.addEventListener('pointerleave', leave, { signal });
    host.addEventListener('pointercancel', leave, { signal });
  }

  return {
    change(changed: JellySettings) {
      const resized = changed.size !== settings.size;
      settings = changed;
      fill();
      if (resized) for (const jelly of jellies) hangThreads(jelly, changed.size);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
