import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { capturePointer } from '@/registry/core/pointer';
import { near } from '@/registry/core/stage-loop';
import { dot, landDots, pointAt, shortWay, sunAt, turn } from './living-globe.sphere';
import type { GlobePlace } from './living-globe.types';

export interface GlobeSettings {
  places: readonly GlobePlace[];
  time?: number | undefined;
  speed: number;
  lights: string;
}

/** The ball in halves of the shorter side. The rest is air around it. */
const SIZE = 0.86;
const LEAN = 1.1;
const RAD = Math.PI / 180;

export function createGlobe({ host, canvas, settings: first, still }: EngineParts<GlobeSettings>) {
  let settings = first;
  const land = landDots();
  const start = first.places[0];
  let yaw = -(start?.longitude ?? 0) * RAD;
  let lean = 0.32;
  let spin = 0;
  let beat = 0;
  /** Where a chosen place faces you. */
  let goal: { yaw: number; lean: number } | null = null;
  let hand: { x: number; y: number; time: number } | null = null;
  /** Nothing turns by itself while somebody reads a label. */
  let isRead = false;

  function move(seconds: number) {
    beat += seconds;
    if (goal) {
      const way = shortWay(yaw, goal.yaw);
      yaw = still ? goal.yaw : near(yaw, yaw + way, seconds, 5);
      lean = still ? goal.lean : near(lean, goal.lean, seconds, 5);
      return;
    }
    if (hand || still) return;
    const calm = isRead ? 0 : (settings.speed * Math.PI * 2) / 60;
    spin = near(spin, calm, seconds, 1.8);
    yaw += spin * seconds;
  }

  function placeLabels(radius: number, width: number, height: number) {
    settings.places.forEach(({ latitude, longitude }, index) => {
      const label = host.parentElement?.querySelectorAll<HTMLElement>('[data-place]')[index];
      if (!label) return;
      const [x, y, z] = turn(pointAt(latitude, longitude), yaw, lean);
      label.style.transform = `translate(${width / 2 + x * radius}px, ${height / 2 - y * radius}px)`;
      const seen = Math.max(0, Math.min(1, (z - 0.12) * 6));
      label.style.opacity = String(seen);
      label.style.pointerEvents = seen > 0.5 ? '' : 'none';
      label.dataset['side'] = x > 0.35 ? 'left' : 'right';
    });
  }

  const stage = createCanvasStage(host, canvas, {
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      move(seconds);
      const ink = stage.ink();
      const radius = (Math.min(size.width, size.height) / 2) * SIZE;
      const [middleX, middleY] = [size.width / 2, size.height / 2];
      const sunWorld = sunAt(settings.time ?? Date.now());
      const [sunX, sunY, sunZ] = turn(sunWorld, yaw, lean);
      pen.clearRect(0, 0, size.width, size.height);

      // The sea: lighter on the side of the sun, and a thin rim of air all around.
      const sea = pen.createRadialGradient(
        middleX + sunX * radius * 0.8,
        middleY - sunY * radius * 0.8,
        0,
        middleX + sunX * radius * 0.8,
        middleY - sunY * radius * 0.8,
        radius * 1.7,
      );
      sea.addColorStop(0, ink);
      sea.addColorStop(1, 'transparent');
      pen.beginPath();
      pen.arc(middleX, middleY, radius, 0, Math.PI * 2);
      pen.globalAlpha = 0.07 + 0.07 * Math.max(0, sunZ);
      pen.fillStyle = sea;
      pen.fill();
      pen.globalAlpha = 0.16;
      pen.lineWidth = 1;
      pen.strokeStyle = ink;
      pen.stroke();

      const grain = Math.max(0.75, radius / 165);
      for (const { at, chance } of land) {
        const [x, y, z] = turn(at, yaw, lean);
        if (z <= 0.02) continue;
        const light = dot(at, sunWorld);
        // Dusk is a wide band, as it is seen from space.
        const day = Math.max(0, Math.min(1, light * 4 + 0.5));
        const edge = Math.min(1, z * 2.2);
        const isCity = chance > 0.8;
        const lamp = isCity ? 1 - day : 0;
        pen.fillStyle = lamp > 0.5 ? settings.lights : ink;
        pen.globalAlpha =
          edge *
          (lamp > 0.5 ? 0.95 * (0.72 + 0.28 * Math.sin(beat * 2 + chance * 60)) : 0.16 + 0.6 * day);
        pen.beginPath();
        const dotSize = grain * (0.55 + 0.45 * z) * (lamp > 0.5 ? 1.35 : 1);
        pen.arc(middleX + x * radius, middleY - y * radius, dotSize, 0, Math.PI * 2);
        pen.fill();
      }
      pen.globalAlpha = 1;
      placeLabels(radius, size.width, size.height);
      return !still;
    },
  });
  if (!stage) return null;
  const { signal } = stage;
  const root = host.parentElement ?? host;
  root.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button')))
        return;
      goal = null;
      spin = 0;
      hand = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      capturePointer(root, event.pointerId);
      stage.wake();
    },
    { signal },
  );
  root.addEventListener(
    'pointermove',
    (event) => {
      if (!hand) return;
      const radius = (Math.min(stage.size.width, stage.size.height) / 2) * SIZE || 1;
      const seconds = Math.max(0.004, (event.timeStamp - hand.time) / 1000);
      // The place under the finger stays under it.
      const across = (event.clientX - hand.x) / radius;
      yaw += across;
      lean = Math.max(-LEAN, Math.min(LEAN, lean + (event.clientY - hand.y) / radius));
      spin = (spin + across / seconds) / 2;
      hand = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      stage.wake();
    },
    { signal },
  );
  const letGo = (event: PointerEvent) => {
    if (hand && event.timeStamp - hand.time > 80) spin = 0;
    hand = null;
  };
  root.addEventListener('pointerup', letGo, { signal });
  root.addEventListener('pointercancel', letGo, { signal });

  return {
    change(next: GlobeSettings) {
      settings = next;
      stage.wake();
    },
    /** Turns a place to the front. */
    face(id: string) {
      const place = settings.places.find((one) => one.id === id);
      if (!place) return;
      goal = {
        yaw: -place.longitude * RAD,
        lean: Math.max(-LEAN, Math.min(LEAN, place.latitude * RAD * 0.8)),
      };
      stage.wake();
    },
    read(on: boolean) {
      isRead = on;
      if (!on) goal = null;
    },
    destroy: () => stage.destroy(),
  };
}
