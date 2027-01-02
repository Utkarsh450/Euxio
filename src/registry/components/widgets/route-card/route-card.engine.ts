import { createCanvasStage } from '@/registry/core/canvas-engine';
import { capturePointer } from '@/registry/core/pointer';
import { near } from '@/registry/core/stage-loop';
import type { RoutePoint } from './route-card.types';
import { placeAt } from './route-card.way';

export interface MapSettings {
  points: readonly RoutePoint[];
  streets: readonly (readonly [RoutePoint, RoutePoint])[];
  travelled: number;
  /** From high above, with the whole way in the picture. */
  isWhole: boolean;
}
/** Eye: how high above the street, and how far behind the car. In meters. */
const EYE = { high: 118, behind: 66, tip: 0.98 };
const mix = (from: number, to: number, part: number) => from + (to - from) * part;
const CLOSEST = 9;
const nothing = { change: () => undefined, destroy: () => undefined };

/** The map, seen from behind and above, and turned so that the way ahead is up. */
export function createMap(host: HTMLElement, first: MapSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'absolute inset-0 size-full text-foreground';
  host.append(canvas);
  let travelled = first.travelled;
  let heading = placeAt(first.points, first.travelled).heading;
  let time = 0;
  let whole = first.isWhole ? 1 : 0;
  const look = { by: 0, from: 0, isHeld: false };

  const stage = createCanvasStage(host, canvas, {
    paint(seconds) {
      const { pen, size } = stage ?? {};
      if (!pen || !size || !stage) return false;
      const { width, height } = size;
      time += seconds;
      travelled = still ? settings.travelled : near(travelled, settings.travelled, seconds, 2.6);
      const car = placeAt(settings.points, travelled);
      const turn = Math.atan2(Math.sin(car.heading - heading), Math.cos(car.heading - heading));
      heading = still ? car.heading : heading + turn * (1 - Math.exp(-seconds * 7));
      if (!look.isHeld) look.by = near(look.by, 0, seconds, 3);
      whole = still
        ? Number(settings.isWhole)
        : near(whole, settings.isWhole ? 1 : 0, seconds, 4.2);
      const rise = whole * whole * (3 - 2 * whole);
      const xs = settings.points.map(([x]) => x);
      const ys = settings.points.map(([, y]) => y);
      const [west, east] = [Math.min(...xs), Math.max(...xs)];
      const [south, north] = [Math.min(...ys), Math.max(...ys)];
      // So high that all of it fits, with some room around it.
      const above = Math.max((north - south) * 1.38, (east - west) * 1.5 * (height / width), 160);
      const middle = [
        mix(car.at[0], (west + east) / 2, rise),
        mix(car.at[1], (south + north) / 2, rise),
      ] as const;
      const eye = {
        high: mix(EYE.high, above, rise),
        behind: mix(EYE.behind, above * 0.06, rise),
        tip: mix(EYE.tip, 1.5, rise),
      };
      // North is up again, the short way around.
      const view = heading * (1 - rise) + look.by;
      const [sin, cos] = [Math.sin(view), Math.cos(view)];
      const [down, flat] = [Math.sin(eye.tip), Math.cos(eye.tip)];
      const focus = height * 1.05;
      /** From the map to the picture. Nothing for what lies behind the eye. */
      const see = (x: number, y: number) => {
        const [dx, dy] = [x - middle[0], y - middle[1]];
        const right = dx * cos - dy * sin;
        const ahead = dx * sin + dy * cos + eye.behind;
        const deep = ahead * flat + eye.high * down;
        if (deep < CLOSEST) return null;
        const up = ahead * down - eye.high * flat;
        const scale = focus / deep;
        return {
          x: width / 2 + right * scale,
          y: height * mix(0.62, 0.5, rise) - up * scale,
          scale,
        };
      };
      const ink = stage.ink();
      pen.clearRect(0, 0, width, height);
      pen.lineCap = 'round';
      pen.lineJoin = 'round';

      /** Pieces get thinner with the distance, so each one is drawn on its own. */
      const road = (from: RoutePoint, to: RoutePoint, wide: number, color: string) => {
        const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const count = Math.max(1, Math.ceil(long / 14));
        pen.fillStyle = color;
        const [acrossX, acrossY] = [
          ((to[1] - from[1]) / (long || 1)) * wide * 0.5,
          ((from[0] - to[0]) / (long || 1)) * wide * 0.5,
        ];
        const left: { x: number; y: number }[] = [];
        const right: { x: number; y: number }[] = [];
        for (let i = 0; i <= count; i += 1) {
          const x = from[0] + ((to[0] - from[0]) * i) / count;
          const y = from[1] + ((to[1] - from[1]) * i) / count;
          const [a, b] = [see(x + acrossX, y + acrossY), see(x - acrossX, y - acrossY)];
          if (!a || !b) continue;
          left.push(a);
          right.push(b);
        }
        if (left.length < 2) return;
        pen.beginPath();
        for (const [i, { x, y }] of [...left, ...right.toReversed()].entries())
          if (i === 0) pen.moveTo(x, y);
          else pen.lineTo(x, y);
        pen.closePath();
        pen.fill();
      };
      const dot = (at: RoutePoint, wide: number, color: string) => {
        const spot = see(...at);
        if (!spot) return;
        pen.fillStyle = color;
        pen.beginPath();
        pen.ellipse(
          spot.x,
          spot.y,
          (wide / 2) * spot.scale,
          (wide / 2) * spot.scale * 0.72,
          0,
          0,
          7,
        );
        pen.fill();
      };
      const faint = (much: number) => `color-mix(in srgb, ${ink} ${much}%, transparent)`;
      // All streets on one sheet, or they would be brighter where they cross.
      // From high above they would be too thin to see.
      const broad = mix(1, 1.5, rise);
      pen.globalAlpha = 0.16;
      for (const [from, to] of settings.streets) road(from, to, 13 * broad, ink);
      pen.globalAlpha = 1;

      // What is behind the car is already driven.
      let went = 0;
      for (let i = 1; i < settings.points.length; i += 1) {
        const [from, to] = [settings.points[i - 1], settings.points[i]];
        if (!from || !to) continue;
        const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const part = Math.max(0, Math.min(1, (travelled - went) / (long || 1)));
        const here = [
          from[0] + (to[0] - from[0]) * part,
          from[1] + (to[1] - from[1]) * part,
        ] as const;
        if (part > 0) road(from, here, 9 * broad, faint(34));
        if (part < 1) {
          road(here, to, 9 * broad, ink);
          if (i < settings.points.length - 1) dot(to, 9 * broad, ink);
        }
        went += long;
      }
      const goal = settings.points.at(-1);
      if (goal) {
        const beat = still ? 0.5 : (time * 0.7) % 1;
        dot(goal, (16 + beat * 26) * broad * broad, faint(Math.round((1 - beat) * 26)));
        dot(goal, 17 * broad * broad, '#4d7cdc');
        dot(goal, 7 * broad * broad, '#fff');
      }
      // Far away it gets lost in the haze.
      pen.globalAlpha = 1 - rise;
      const haze = pen.createLinearGradient(0, 0, 0, height * 0.2);
      haze.addColorStop(0, '#000');
      haze.addColorStop(1, 'transparent');
      pen.globalCompositeOperation = 'destination-out';
      pen.fillStyle = haze;
      pen.fillRect(0, 0, width, height * 0.2);
      pen.globalCompositeOperation = 'source-over';
      pen.globalAlpha = 1;

      const spot = see(...car.at);
      if (spot) {
        pen.save();
        pen.translate(spot.x, spot.y);
        pen.fillStyle = 'rgb(77 124 220 / 0.24)';
        pen.beginPath();
        pen.ellipse(0, 0, 25, 19, 0, 0, 7);
        pen.fill();
        pen.scale(1, 0.84);
        pen.rotate(car.heading - view);
        pen.beginPath();
        pen.moveTo(0, -14);
        pen.lineTo(11, 11);
        pen.lineTo(0, 5.5);
        pen.lineTo(-11, 11);
        pen.closePath();
        pen.lineWidth = 5;
        pen.strokeStyle = '#fff';
        pen.stroke();
        pen.fillStyle = '#4873cd';
        pen.fill();
        pen.restore();
      }
      return !still;
    },
  });
  if (!stage) {
    canvas.remove();
    return nothing;
  }
  const { signal } = stage;
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      capturePointer(host, event.pointerId);
      Object.assign(look, { isHeld: true, from: event.clientX + look.by * 170 });
    },
    { signal },
  );
  host.addEventListener(
    'pointermove',
    (event) => {
      if (!look.isHeld) return;
      look.by = Math.max(-1.5, Math.min(1.5, (look.from - event.clientX) / 170));
      stage.wake();
    },
    { signal },
  );
  for (const name of ['pointerup', 'pointercancel'] as const)
    host.addEventListener(name, () => (look.isHeld = false), { signal });

  return {
    change(next: MapSettings) {
      if (next.points !== settings.points) {
        travelled = next.travelled;
        ({ heading } = placeAt(next.points, next.travelled));
      }
      settings = next;
      stage.wake();
    },
    destroy() {
      stage.destroy();
      canvas.remove();
    },
  };
}
