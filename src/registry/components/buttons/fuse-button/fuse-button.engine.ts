import type { MotionValue } from 'motion/react';
import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { fuseOf } from './fuse-button.path';

export interface FuseSettings {
  /** How much has burnt, from 0 to 1. */
  burnt: MotionValue<number>;
  isLit: boolean;
  isDone: boolean;
}

/** Room around the button for sparks and smoke, and how far outside of it the fuse lies. */
export const ROOM = 152;
const AWAY = 7;

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  lasts: number;
  size: number;
}
/** A piece of the button, after it has burst. */
interface Chip extends Bit {
  turn: number;
  spin: number;
  shape: readonly number[];
}

const TAU = Math.PI * 2;
const between = (low: number, high: number) => low + Math.random() * (high - low);

/** A soft ball of light, painted once and then used for every glow. */
function glowOf(stops: readonly (readonly [number, string])[]): HTMLCanvasElement {
  const picture = document.createElement('canvas');
  picture.width = 128;
  picture.height = 128;
  const pen = picture.getContext('2d');
  if (!pen) return picture;
  const light = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, color] of stops) light.addColorStop(at, color);
  pen.fillStyle = light;
  pen.fillRect(0, 0, 128, 128);
  return picture;
}

/** Draws the fuse, what burns on it, and what flies off. */
export function createFuse({ host, canvas, settings: first, still }: EngineParts<FuseSettings>) {
  let settings = first;
  let sparks: Bit[] = [];
  let smoke: Bit[] = [];
  let chips: Chip[] = [];
  let owed = 0;
  let time = 0;
  /** Seconds since it went off, or a lot. */
  let blast = 9;
  const made = createCanvasStage(host, canvas, { paint });
  if (!made) return null;
  const stage = made;
  const button = host.parentElement?.querySelector<HTMLElement>('button');
  const fire = glowOf([
    [0, 'rgb(255 244 214 / 1)'],
    [0.1, 'rgb(255 208 112 / 0.85)'],
    [0.28, 'rgb(255 132 32 / 0.38)'],
    [0.6, 'rgb(255 86 12 / 0.1)'],
    [1, 'rgb(255 70 0 / 0)'],
  ]);
  const cloud = glowOf([
    [0, 'rgb(150 144 140 / 0.5)'],
    [0.5, 'rgb(150 144 140 / 0.2)'],
    [1, 'rgb(150 144 140 / 0)'],
  ]);
  const line = () =>
    fuseOf(
      ROOM - AWAY,
      ROOM - AWAY,
      stage.size.width - (ROOM - AWAY) * 2,
      stage.size.height - (ROOM - AWAY) * 2,
    );

  function spark(x: number, y: number, angle: number, fast: number, lasts = between(0.25, 0.85)) {
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * fast,
      vy: Math.sin(angle) * fast,
      age: 0,
      lasts,
      size: between(0.7, 2),
    });
  }
  function puff(x: number, y: number, count: number, wide = 5, big = 1) {
    for (let i = 0; i < count; i += 1)
      smoke.push({
        x: x + between(-wide, wide),
        y: y + between(-3, 3),
        vx: between(-12, 12) * big,
        vy: between(-46, -16) * big,
        age: 0,
        lasts: between(0.9, 2.1),
        size: between(7, 15) * big,
      });
  }

  function paintCord(from: number) {
    const { pen } = stage;
    const fuse = line();
    pen.lineCap = 'round';
    // What has burnt is a thin trace of ash.
    pen.fillStyle = stage.ink();
    for (let far = 2; far < from; far += 5) {
      const { x, y } = fuse.at(far);
      pen.globalAlpha = 0.14 + ((far * 13) % 7) * 0.02;
      pen.fillRect(x - 0.6, y - 0.6 + Math.sin(far) * 0.8, 1.4, 1.2);
    }
    pen.globalAlpha = 1;
    if (from >= fuse.long - 1) return fuse;
    // What is left is a cord: a dark core, and threads wound around it that catch the light.
    const path = (away: number) => {
      pen.beginPath();
      for (let far = from; ; far += 3) {
        const { x, y } = fuse.at(Math.min(far, fuse.long));
        pen.lineTo(x, y + away);
        if (far >= fuse.long) break;
      }
      pen.stroke();
    };
    pen.strokeStyle = 'rgb(0 0 0 / 0.3)';
    pen.lineWidth = 5.4;
    path(1.6);
    pen.strokeStyle = '#6d5238';
    pen.lineWidth = 5;
    path(0);
    for (let far = Math.ceil(from / 4) * 4; far < fuse.long - 1; far += 4) {
      const { x, y, angle } = fuse.at(far);
      const way = angle + 0.72;
      const [dx, dy] = [Math.cos(way) * 2.7, Math.sin(way) * 2.7];
      const shade = pen.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
      shade.addColorStop(0, '#a98457');
      shade.addColorStop(0.45, '#e9cda0');
      shade.addColorStop(1, '#8d6a43');
      pen.strokeStyle = shade;
      pen.lineWidth = 2.1;
      pen.beginPath();
      pen.moveTo(x - dx, y - dy);
      pen.lineTo(x + dx, y + dy);
      pen.stroke();
    }
    return fuse;
  }

  function paintFire(burnt: number, seconds: number) {
    const { pen } = stage;
    const fuse = line();
    const from = burnt * fuse.long;
    paintCord(from);
    if (!settings.isLit || burnt <= 0) return;
    const head = fuse.at(from);
    const flicker = still ? 1 : 0.84 + Math.sin(time * 61) * 0.1 + Math.random() * 0.24;
    // Behind the spark the cord still glows, and cools down.
    for (let i = 0; i < 26; i += 1) {
      const { x, y } = fuse.at(from - i * 2.6);
      const part = 1 - i / 26;
      pen.globalAlpha = part * part * (0.75 + Math.random() * 0.25);
      pen.fillStyle = `hsl(${12 + part * 34} 100% ${44 + part * 22}%)`;
      pen.beginPath();
      pen.arc(x, y, 0.8 + part * 1.7, 0, TAU);
      pen.fill();
    }
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'lighter';
    const wide = (74 + burnt * 34) * flicker;
    pen.drawImage(fire, head.x - wide / 2, head.y - wide / 2, wide, wide);
    // Needles of light, different in every frame.
    if (!still)
      for (let i = 0; i < 13; i += 1) {
        const way = Math.random() * TAU;
        const long = between(7, 21 + burnt * 12) * flicker;
        pen.globalAlpha = between(0.35, 1);
        pen.strokeStyle = Math.random() < 0.4 ? '#fff3cf' : '#ffb347';
        pen.lineWidth = between(0.5, 1.5);
        pen.beginPath();
        pen.moveTo(head.x + Math.cos(way) * 2, head.y + Math.sin(way) * 2);
        pen.lineTo(head.x + Math.cos(way) * long, head.y + Math.sin(way) * long);
        pen.stroke();
      }
    pen.globalCompositeOperation = 'source-over';
    pen.globalAlpha = 1;
    pen.fillStyle = '#fffaf0';
    pen.beginPath();
    pen.arc(head.x, head.y, 2.6 * flicker, 0, TAU);
    pen.fill();
    if (still || seconds === 0) return;
    owed += seconds * (260 + burnt * 260);
    while (owed > 1) {
      owed -= 1;
      const isWild = Math.random() < 0.45;
      const way = head.angle + Math.PI + between(-1, 1) * (isWild ? 3.14 : 0.8);
      spark(head.x, head.y, way, between(60, 300));
      if (Math.random() < 0.05) puff(head.x, head.y, 1, 2);
    }
  }

  function paintSmoke(seconds: number) {
    const { pen } = stage;
    smoke = smoke.filter((bit) => bit.age < bit.lasts);
    for (const bit of smoke) {
      bit.age += seconds;
      bit.vx *= Math.exp(-seconds * 1.1);
      bit.x += (bit.vx + Math.sin(time * 1.9 + bit.size * 5) * 13) * seconds;
      bit.y += bit.vy * seconds;
      const part = Math.min(1, bit.age / bit.lasts);
      const size = bit.size * (1 + part * 2.6) * 2;
      pen.globalAlpha = Math.sin(part ** 0.6 * Math.PI) * 0.42;
      pen.drawImage(cloud, bit.x - size / 2, bit.y - size / 2, size, size);
    }
    pen.globalAlpha = 1;
  }
  function paintBits(seconds: number) {
    const { pen } = stage;
    for (const chip of chips) {
      chip.age += seconds;
      chip.vy += 620 * seconds;
      chip.x += chip.vx * seconds;
      chip.y += chip.vy * seconds;
      chip.turn += chip.spin * seconds;
      const part = chip.age / chip.lasts;
      pen.save();
      pen.translate(chip.x, chip.y);
      pen.rotate(chip.turn);
      // Each one turns over in the air.
      pen.scale(1, Math.cos(chip.turn * 1.7) * 0.8 + 0.2);
      pen.globalAlpha = Math.min(1, (1 - part) * 2.4);
      pen.beginPath();
      for (let i = 0; i < chip.shape.length; i += 2)
        pen.lineTo(chip.shape[i] ?? 0, chip.shape[i + 1] ?? 0);
      pen.closePath();
      pen.fillStyle = `hsl(${4 + part * 8} ${70 - part * 50}% ${46 - part * 28}%)`;
      pen.fill();
      pen.strokeStyle = `hsl(32 100% ${78 - part * 50}% / ${1 - part})`;
      pen.lineWidth = 0.9;
      pen.stroke();
      pen.restore();
    }
    chips = chips.filter(({ age, lasts }) => age < lasts);
    const next: Bit[] = [];
    pen.globalCompositeOperation = 'lighter';
    for (const bit of sparks) {
      bit.age += seconds;
      bit.vy += 430 * seconds;
      const drag = Math.exp(-seconds * 2.7);
      bit.vx *= drag;
      bit.vy *= drag;
      bit.x += bit.vx * seconds;
      bit.y += bit.vy * seconds;
      const part = bit.age / bit.lasts;
      if (part >= 1) {
        // Some of them burst once more, as a sparkler does.
        if (bit.size > 1.55 && next.length < 40)
          for (let i = 0; i < 4; i += 1) {
            const way = Math.random() * TAU;
            next.push({
              x: bit.x,
              y: bit.y,
              vx: Math.cos(way) * 90,
              vy: Math.sin(way) * 90,
              age: 0,
              lasts: 0.16,
              size: 0.8,
            });
          }
        continue;
      }
      next.push(bit);
      pen.globalAlpha = 1 - part * part;
      pen.strokeStyle = `hsl(${50 - part * 36} 100% ${76 - part * 26}%)`;
      pen.lineWidth = bit.size;
      pen.beginPath();
      pen.moveTo(bit.x, bit.y);
      pen.lineTo(bit.x - bit.vx * 0.03, bit.y - bit.vy * 0.03);
      pen.stroke();
      if (bit.size > 1.5) {
        pen.globalAlpha *= 0.5;
        pen.drawImage(fire, bit.x - 6, bit.y - 6, 12, 12);
      }
    }
    sparks = next;
    pen.globalCompositeOperation = 'source-over';
    pen.globalAlpha = 1;
  }
  function paintBlast() {
    if (blast > 0.7) return;
    const { pen, size } = stage;
    const [x, y] = [size.width / 2, size.height / 2];
    const part = blast / 0.7;
    const wide = size.width * (0.5 + part * 0.9);
    pen.globalCompositeOperation = 'lighter';
    pen.globalAlpha = (1 - part) ** 2;
    pen.drawImage(fire, x - wide / 2, y - wide / 3, wide, wide / 1.5);
    pen.globalCompositeOperation = 'source-over';
    // The push of air runs ahead of everything.
    const grown = 90 * (1 - (1 - part) ** 3);
    pen.globalAlpha = (1 - part) * 0.75;
    pen.strokeStyle = '#ffc27a';
    pen.lineWidth = 3.4 * (1 - part) + 0.3;
    const half = ROOM - 8;
    pen.beginPath();
    pen.roundRect(
      half - grown * 0.55,
      half - grown * 0.5,
      size.width - half * 2 + grown * 1.1,
      size.height - half * 2 + grown,
      999,
    );
    pen.stroke();
    pen.globalAlpha = 1;
  }

  /** The button feels the fire: light falls on it, and it trembles more and more. */
  function touch(burnt: number) {
    if (!button) return;
    const isLit = settings.isLit && burnt > 0;
    const fuse = line();
    const head = fuse.at(burnt * fuse.long);
    button.style.setProperty('--fire-x', `${head.x - ROOM}px`);
    button.style.setProperty('--fire-y', `${head.y - ROOM}px`);
    button.style.setProperty('--fire', isLit ? String(0.75 + Math.random() * 0.25) : '0');
    button.style.setProperty('--heat', isLit ? String(burnt) : '0');
    const much = still ? 0 : blast < 0.3 ? (0.3 - blast) * 26 : isLit ? burnt ** 3 * 2.6 : 0;
    button.style.translate =
      much > 0.02 ? `${between(-much, much)}px ${between(-much, much)}px` : '';
  }

  function goOff() {
    blast = 0;
    const fuse = line();
    const { width, height } = stage.size;
    for (let i = 0; i < 260; i += 1) {
      const { x, y, angle } = fuse.at(Math.random() * fuse.long);
      spark(x, y, angle - Math.PI / 2 + between(-0.9, 0.9), between(120, 620), between(0.35, 1.15));
    }
    for (let i = 0; i < 46; i += 1) {
      const x = between(ROOM, width - ROOM);
      const y = between(ROOM, height - ROOM);
      const way = Math.atan2(y - height / 2, (x - width / 2) * 0.5) + between(-0.5, 0.5);
      const big = between(2, 7.5);
      chips.push({
        x,
        y,
        vx: Math.cos(way) * between(60, 330),
        vy: Math.sin(way) * between(60, 260) - between(40, 200),
        age: 0,
        lasts: between(0.7, 1.35),
        size: big,
        turn: Math.random() * TAU,
        spin: between(-13, 13),
        shape: Array.from({ length: 5 }, (_, n) => {
          const far = big * between(0.6, 1.2);
          return [Math.cos((n / 5) * TAU) * far, Math.sin((n / 5) * TAU) * far];
        }).flat(),
      });
    }
    for (let i = 0; i < 16; i += 1) {
      const { x, y } = fuse.at((i / 16) * fuse.long);
      puff(x, y, 1, 6, 1.7);
    }
  }

  function paint(seconds: number): boolean {
    time += seconds;
    blast += seconds;
    const { pen, size } = stage;
    pen.clearRect(0, 0, size.width, size.height);
    const burnt = settings.burnt.get();
    paintSmoke(seconds);
    if (!settings.isDone) paintFire(burnt, seconds);
    paintBlast();
    paintBits(seconds);
    touch(burnt);
    const isMoving = sparks.length + smoke.length + chips.length > 0 || blast < 0.7;
    return settings.isLit || settings.burnt.isAnimating() || isMoving;
  }

  return {
    change(next: FuseSettings) {
      const old = settings;
      settings = next;
      if (!still && stage.size.width > 0) {
        const burnt = next.burnt.get();
        const fuse = line();
        const head = fuse.at(burnt * fuse.long);
        if (old.isLit && !next.isLit && !next.isDone && burnt > 0.02) {
          // Put out, it hisses.
          puff(head.x, head.y, 9 + Math.round(burnt * 12), 5);
          for (let i = 0; i < 26; i += 1)
            spark(head.x, head.y, Math.random() * TAU, between(20, 130), 0.3);
        }
        if (!old.isDone && next.isDone) goOff();
      }
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
