import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import {
  burst,
  climb,
  glow,
  launch,
  shapes,
  type Rocket,
  type Shape,
  type Spark,
} from './fireworks.motion';

export interface FireworkSettings {
  colors: readonly string[];
  every: number;
  size: number;
}

const MOST_SPARKS = 1800;
/** Seconds of holding that make the largest one. */
const LONGEST_HOLD = 1.6;
/** The tail of a spark is as long as its way in this time. */
const TAIL = 0.13;

function paintLight(
  pen: CanvasRenderingContext2D,
  { x, y }: Spot,
  radius: number,
  color: string,
  alpha: number,
) {
  const [red, green, blue] = rgbOf(color).map((part) => Math.round(part * 255));
  const light = pen.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, `rgb(${red} ${green} ${blue} / ${alpha})`);
  light.addColorStop(1, `rgb(${red} ${green} ${blue} / 0)`);
  pen.globalAlpha = 1;
  pen.fillStyle = light;
  pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function createFireworks({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<FireworkSettings>) {
  let settings = first;
  let rockets: Rocket[] = [];
  let sparks: Spark[] = [];
  let flashes: (Spot & { age: number; power: number; color: number })[] = [];
  let wait = 0.3;
  let next = 0;
  /** A rocket that is being loaded. */
  let load: (Spot & { id: number; time: number }) | null = null;

  const colorOf = (at: number) => settings.colors[at % settings.colors.length] ?? '#ffb020';

  function explode(rocket: Rocket, shape: Shape) {
    sparks.push(...burst(rocket, shape, settings.size, Math.random));
    sparks = sparks.slice(-MOST_SPARKS);
    const { x, y, power, color } = rocket;
    flashes.push({ x, y, power, color, age: 0 });
  }

  function send(place: Spot, power: number, floor: number) {
    next += 1;
    rockets.push(launch(place, floor + 10, power, next, (Math.random() - 0.5) * 120));
  }

  function paintSparks(pen: CanvasRenderingContext2D, night: boolean) {
    pen.lineCap = 'round';
    // Added light is only right on a dark page. On a light one it would turn white.
    pen.globalCompositeOperation = night ? 'lighter' : 'source-over';
    for (const { x, y, speedX, speedY, age, lasts, color } of sparks) {
      const left = 1 - age / lasts;
      // They glitter at the end.
      const glitter = left < 0.4 ? 0.55 + 0.45 * Math.sin(age * 60 + x) : 1;
      pen.globalAlpha = Math.min(1, left * 1.8) * glitter;
      pen.strokeStyle = colorOf(color);
      pen.lineWidth = 1.2 + 1.8 * left;
      pen.beginPath();
      pen.moveTo(x - speedX * TAIL * left, y - speedY * TAIL * left);
      pen.lineTo(x, y);
      pen.stroke();
      // A hot point at the tip.
      pen.lineWidth *= 1.5;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + 0.01, y);
      pen.stroke();
    }
  }

  function pose(width: number, height: number) {
    // One quiet picture for people who prefer less motion.
    sparks = [];
    for (const [at, [x, y]] of [
      [0.24, 0.34],
      [0.76, 0.28],
      [0.5, 0.74],
    ].entries()) {
      const place = { x: width * (x ?? 0), y: height * (y ?? 0) };
      const rocket = launch(place, height, 1, at * 2, 0);
      explode({ ...rocket, ...place }, 'ball');
    }
    flashes = [];
    for (let time = 0; time < 0.6; time += 1 / 60) for (const spark of sparks) glow(spark, 1 / 60);
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && still && pose(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size, ink } = stage;
      const night = rgbOf(ink())[1] > 0.5;
      if (!still && settings.every > 0 && !load) {
        wait -= seconds;
        if (wait <= 0) {
          wait = settings.every * (0.6 + Math.random() * 0.8);
          const place = {
            x: size.width * (0.12 + Math.random() * 0.76),
            y: size.height * (0.14 + Math.random() * 0.36),
          };
          send(place, 0.7 + Math.random() * 0.5, size.height);
        }
      }
      if (load) load.time = Math.min(LONGEST_HOLD, load.time + seconds);
      rockets = rockets.filter((rocket) => {
        if (climb(rocket, seconds)) return true;
        explode(
          rocket,
          Math.random() < 0.45
            ? 'ball'
            : (shapes[Math.floor(Math.random() * shapes.length)] ?? 'ball'),
        );
        return false;
      });
      if (!still) sparks = sparks.filter((spark) => glow(spark, seconds));
      for (const flash of flashes) flash.age += seconds;
      flashes = flashes.filter(({ age }) => age < 0.35);

      pen.globalCompositeOperation = 'source-over';
      pen.clearRect(0, 0, size.width, size.height);
      paintSparks(pen, night);
      for (const { x, y, speedX, speedY, color } of rockets) {
        pen.globalAlpha = 0.9;
        pen.strokeStyle = colorOf(color);
        pen.lineWidth = 2.5;
        pen.beginPath();
        pen.moveTo(x - speedX * 0.07, y - speedY * 0.07);
        pen.lineTo(x, y);
        pen.stroke();
        paintLight(pen, { x, y }, 14, colorOf(color), 0.6);
      }
      for (const flash of flashes) {
        const left = 1 - flash.age / 0.35;
        const wide = 190 * settings.size * Math.sqrt(flash.power);
        paintLight(pen, flash, wide, colorOf(flash.color), left * left * (night ? 0.5 : 0.3));
      }
      if (load) {
        const part = load.time / LONGEST_HOLD;
        paintLight(pen, load, 24 + 60 * part, colorOf(next + 1), 0.25 + 0.45 * part);
        pen.globalAlpha = 0.9;
        pen.strokeStyle = colorOf(next + 1);
        pen.lineWidth = 2;
        pen.beginPath();
        pen.arc(load.x, load.y, 20, -Math.PI / 2, -Math.PI / 2 + part * Math.PI * 2);
        pen.stroke();
      }
      pen.globalAlpha = 1;
      const busy = rockets.length + sparks.length + flashes.length > 0;
      return !still && (settings.every > 0 || busy || load !== null);
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  if (!still) {
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || load) return;
        load = { ...stage.placeOf(event), id: event.pointerId, time: 0 };
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerId === load?.id) Object.assign(load, stage.placeOf(event));
      },
      { signal, passive: true },
    );
    // Also when it is let go outside.
    window.addEventListener(
      'pointerup',
      (event) => {
        if (event.pointerId !== load?.id) return;
        send(load, 0.9 + (load.time / LONGEST_HOLD) * 1.9, stage.size.height);
        load = null;
        playSound('whoosh');
        stage.wake();
      },
      { signal },
    );
    window.addEventListener(
      'pointercancel',
      (event) => {
        if (event.pointerId === load?.id) load = null;
      },
      { signal },
    );
  }

  return {
    change(changed: FireworkSettings) {
      if (changed.every !== settings.every) wait = Math.min(wait, changed.every);
      settings = changed;
      if (still && stage.size.width > 0) pose(stage.size.width, stage.size.height);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
