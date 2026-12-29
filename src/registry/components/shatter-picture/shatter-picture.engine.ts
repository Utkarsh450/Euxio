import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import {
  crack,
  fallShard,
  mendShard,
  throwShards,
  type Shard,
  type Spot,
} from './shatter-picture.shards';

export interface ShatterSettings {
  src: string;
  radius: number;
  mend: number;
  force: number;
  onBreak?: (() => void) | undefined;
}

/** The host is larger than the picture on every side by this part, so the pieces have room to fly. */
export const ROOM = 0.4;
/** Seconds until the cracks have run through the picture. */
const CRACK = 0.16;
type Phase = 'whole' | 'cracked' | 'broken' | 'mending';

const pictureSize = (width: number, height: number) => ({
  width: width / (1 + ROOM * 2),
  height: height / (1 + ROOM * 2),
});

export function createShatter({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<ShatterSettings>) {
  const root = host.parentElement;
  const image = root?.querySelector('img');
  if (!root || !image) return null;
  let settings = first;
  let phase: Phase = 'whole';
  let shards: Shard[] = [];
  let hit: Spot = { x: 0, y: 0 };
  let age = 0;
  let press: number | null = null;

  function enter(next: Phase) {
    phase = next;
    age = 0;
    // The real picture is only away while its pieces are painted.
    image?.style.setProperty('opacity', next === 'whole' ? '' : '0');
    if (root) root.dataset['phase'] = next;
  }

  function paintShard(
    pen: CanvasRenderingContext2D,
    shard: Shard,
    size: { width: number; height: number },
    line: number,
  ) {
    const { corners, middle } = shard;
    pen.save();
    pen.translate(middle.x + shard.x, middle.y + shard.y);
    pen.rotate(shard.angle);
    pen.translate(-middle.x, -middle.y);
    pen.beginPath();
    pen.roundRect(0, 0, size.width, size.height, settings.radius);
    pen.clip();
    pen.beginPath();
    for (const { x, y } of corners) pen.lineTo(x, y);
    pen.closePath();
    pen.save();
    pen.clip();
    if (image?.naturalWidth) {
      const scale = Math.max(size.width / image.naturalWidth, size.height / image.naturalHeight);
      const [wide, high] = [image.naturalWidth * scale, image.naturalHeight * scale];
      pen.drawImage(image, (size.width - wide) / 2, (size.height - high) / 2, wide, high);
    }
    pen.restore();
    // The edge of the glass catches the light.
    pen.globalAlpha = line;
    pen.lineWidth = 1.4;
    pen.strokeStyle = '#fff';
    pen.stroke();
    pen.restore();
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => {
      shards = [];
      press = null;
      enter('whole');
    },
    paint(seconds) {
      if (!stage) return false;
      const { pen, size: all } = stage;
      const size = pictureSize(all.width, all.height);
      age += seconds;
      pen.clearRect(0, 0, all.width, all.height);
      if (phase === 'whole') return false;

      if (phase === 'broken') {
        for (const shard of shards) fallShard(shard, seconds);
        if (settings.mend > 0 && age > settings.mend) enter('mending');
      } else if (phase === 'mending') {
        const away = shards.map((shard) => mendShard(shard, seconds));
        if (!away.includes(true)) {
          enter('whole');
          playSound('on');
          return false;
        }
      }
      pen.save();
      pen.translate(size.width * ROOM, size.height * ROOM);
      const reach = Math.hypot(size.width, size.height);
      const front = phase === 'cracked' ? (age / CRACK) * reach : Infinity;
      for (const shard of shards) {
        const far = Math.hypot(shard.middle.x - hit.x, shard.middle.y - hit.y);
        const off = Math.min(1, (Math.hypot(shard.x, shard.y) + Math.abs(shard.angle) * 30) / 14);
        const line = phase === 'mending' ? off * 0.7 : far < front ? 0.75 : 0;
        paintShard(pen, shard, size, line);
      }
      pen.restore();
      if (phase === 'cracked') return age < CRACK;
      if (phase === 'mending' || settings.mend > 0) return true;
      // Broken for good: it rests once nothing is left to see, until the next click.
      return shards.some(({ y }) => y <= size.height * 3);
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  function strike(place: Spot) {
    if (!stage || !image?.naturalWidth) return;
    hit = place;
    shards = crack(pictureSize(stage.size.width, stage.size.height), hit, Math.random);
    enter('cracked');
    playSound('tick');
    stage.wake();
  }
  function fall(held: number) {
    if (!stage || phase !== 'cracked') return;
    const size = pictureSize(stage.size.width, stage.size.height);
    // Holding builds up force.
    throwShards(shards, hit, size, settings.force * (0.8 + Math.min(1, held)), Math.random);
    enter('broken');
    playSound('remove');
    settings.onBreak?.();
    stage.wake();
  }

  if (!still) {
    root.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || press !== null) return;
        if (phase === 'broken') {
          enter('mending');
          stage.wake();
          return;
        }
        // A piece may be hit again while it is on its way back.
        const box = root.getBoundingClientRect();
        const { width, height } = pictureSize(stage.size.width, stage.size.height);
        press = event.pointerId;
        strike({
          x: ((event.clientX - box.left) / (box.width || 1)) * width,
          y: ((event.clientY - box.top) / (box.height || 1)) * height,
        });
      },
      { signal, passive: true },
    );
    window.addEventListener(
      'pointerup',
      (event) => {
        if (event.pointerId !== press) return;
        press = null;
        fall(age);
      },
      { signal },
    );
    window.addEventListener(
      'pointercancel',
      (event) => {
        if (event.pointerId !== press) return;
        // The page scrolls instead, so nothing breaks.
        press = null;
        enter('whole');
        stage.wake();
      },
      { signal },
    );
    root.addEventListener(
      'click',
      (event) => {
        // Only from the keyboard. A pointer has already done it.
        if (event.detail > 0) return;
        if (phase === 'broken') enter('mending');
        else {
          const { width, height } = pictureSize(stage.size.width, stage.size.height);
          strike({ x: width / 2, y: height / 2 });
          fall(0.3);
        }
        stage.wake();
      },
      { signal },
    );
  }

  return {
    change(next: ShatterSettings) {
      settings = next;
      stage.wake();
    },
    destroy() {
      image.style.removeProperty('opacity');
      delete root.dataset['phase'];
      stage.destroy();
    },
  };
}
