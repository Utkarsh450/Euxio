import { boxIn } from '@/registry/core/box';
import { createCanvasStage } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import { icons } from './living-nav.icons';
import { createGlass, leapOf, slosh, splash, WAVES, type Glass } from './living-nav.ink';
import type { NavPlace } from './living-nav.types';

export interface NavSettings {
  places: readonly NavPlace[];
  at: number;
}
interface Spray {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  color: string;
}

const inks = ['#4d7cff', '#00a89d', '#ff4f6d', '#ff9a1f', '#9a5cff'] as const;
export const inkOf = (places: readonly NavPlace[], index: number) =>
  places[index]?.color ?? inks[index % inks.length] ?? '#4d7cff';
/** Pixels for one of the 24 units of an icon. */
const UNIT = 1.3;
const TAU = Math.PI * 2;
const nothing = { change: () => undefined, destroy: () => undefined };

/** Draws the icons, their ink, and the drop that carries it. */
export function createNav(host: HTMLElement, first: NavSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className =
    'pointer-events-none absolute inset-0 z-10 size-full text-foreground transition-[color] duration-75';
  const frame = host.querySelector<HTMLElement>('[data-sky]');
  if (!frame) return nothing;
  frame.append(canvas);
  let glasses: Glass[] = first.places.map((_, i) => createGlass(i === first.at ? 1 : 0));
  let lives: number[] = first.places.map(() => 99);
  let drop: { from: number; to: number; part: number; lasts: number; high: number } | null = null;
  let sprays: Spray[] = [];
  let spots: { x: number; y: number }[] = [];
  let tilt = 0;
  const made = createCanvasStage(frame, canvas, { paint, resized: measure });
  if (!made) {
    canvas.remove();
    return nothing;
  }
  const stage = made;

  function measure() {
    spots = [...host.querySelectorAll('[data-place]')].map((element) => {
      const box = boxIn(frame ?? host, element.getBoundingClientRect());
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
  }
  const spotOf = (index: number) => spots[index] ?? { x: 0, y: 0 };

  function spray(x: number, y: number, count: number, fast: number, color: string) {
    for (let i = 0; i < count; i += 1) {
      const way = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      const quick = fast * (0.35 + Math.random() * 0.75);
      sprays.push({
        x: x + (Math.random() - 0.5) * 8,
        y,
        vx: Math.cos(way) * quick,
        vy: Math.sin(way) * quick,
        size: 1 + Math.random() * 2.7,
        age: 0,
        color,
      });
    }
  }

  function moveDrop(seconds: number) {
    if (!drop) return;
    drop.part = Math.min(1, drop.part + seconds / drop.lasts);
    if (drop.part < 1) return;
    const { to, from } = drop;
    drop = null;
    const spot = spotOf(to);
    const glass = glasses[to];
    lives[to] = 0;
    if (glass) splash(glass, to > from ? 0.36 : 0.64, 92);
    spray(spot.x, spot.y - 6, 20, 265, inkOf(settings.places, to));
    tilt = (to > from ? 1 : -1) * 0.5;
    playSound('drop');
    playSound('tick', to);
  }

  /** The drop, long when it is fast. Its color turns on the way. */
  function paintDrop() {
    if (!drop) return;
    const { pen } = stage;
    const [a, b] = [spotOf(drop.from), spotOf(drop.to)];
    const { part, high } = drop;
    const at = (t: number) => ({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * high - 4,
    });
    const colors = [inkOf(settings.places, drop.from), inkOf(settings.places, drop.to)] as const;
    const color = `color-mix(in oklab, ${colors[0]} ${Math.round((1 - part) * 100)}%, ${colors[1]})`;
    pen.fillStyle = color;
    // A tail of smaller and smaller balls, grown together.
    for (let i = 27; i >= 0; i -= 1) {
      const then = part - i * 0.0095 * (0.5 + Math.sin(part * Math.PI));
      if (then < 0) continue;
      const { x, y } = at(then);
      const grown = Math.min(1, part * 7) * Math.min(1, (1 - part) * 9 + 0.45);
      pen.beginPath();
      pen.arc(x, y, (8.4 - i * 0.285) * grown, 0, TAU);
      pen.fill();
    }
    const { x, y } = at(part);
    pen.fillStyle = 'rgb(255 255 255 / 0.75)';
    pen.beginPath();
    pen.ellipse(x - 2.6, y - 3.1, 2.2, 1.5, -0.6, 0, TAU);
    pen.fill();
    if (Math.random() < 0.4 && part > 0.1) spray(x, y, 1, 50, colors[0]);
  }

  function paintIcon(index: number, seconds: number) {
    const place = settings.places[index];
    const glass = glasses[index];
    if (!place || !glass) return false;
    const { pen } = stage;
    const { x, y } = spotOf(index);
    const icon = icons[place.icon];
    const color = inkOf(settings.places, index);
    const isHere = index === settings.at && drop?.to !== index;
    lives[index] = (lives[index] ?? 99) + seconds;
    const life = isHere && !still ? (lives[index] ?? 99) : 99;
    glass.full = still
      ? Number(isHere)
      : near(glass.full, Number(isHere), seconds, isHere ? 9 : 13);
    const moves = slosh(glass, seconds) || Math.abs(glass.full - Number(isHere)) > 0.004;
    const { full } = glass;
    pen.save();
    pen.translate(x, y);
    pen.scale(UNIT, UNIT);
    pen.translate(-12, -12);
    pen.lineWidth = 1.75;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.strokeStyle = full > 0.35 ? color : stage.ink();
    const pose = { pen, life, full, color };
    icon.move?.(pose);
    const body = new Path2D(icon.body);
    if (full > 0.01) {
      pen.save();
      pen.clip(body);
      const top = 23 - full * 22;
      const light = pen.createLinearGradient(0, 2, 0, 22);
      light.addColorStop(0, `color-mix(in oklab, ${color} 72%, white)`);
      light.addColorStop(1, color);
      // The wave behind is paler, and a little late.
      for (const [away, alpha, shift] of [
        [-1.5, 0.45, 3],
        [0, 1, 0],
      ] as const) {
        pen.globalAlpha = alpha;
        pen.fillStyle = light;
        pen.beginPath();
        pen.moveTo(0, 26);
        for (let i = 0; i < WAVES; i += 1) {
          const rise = glass.rise[Math.min(WAVES - 1, i + shift)] ?? 0;
          pen.lineTo((i / (WAVES - 1)) * 24, top + away - rise * 0.16);
        }
        pen.lineTo(24, 26);
        pen.closePath();
        pen.fill();
      }
      pen.globalAlpha = 1;
      pen.restore();
    }
    pen.stroke(body);
    if (icon.lines) pen.stroke(new Path2D(icon.lines));
    icon.over?.(pose);
    pen.restore();
    return moves;
  }

  function paint(seconds: number): boolean {
    const { pen, size } = stage;
    pen.clearRect(0, 0, size.width, size.height);
    moveDrop(seconds);
    let moves = drop !== null;
    for (const index of settings.places.keys()) moves = paintIcon(index, seconds) || moves;
    paintDrop();
    for (const bit of sprays) {
      bit.age += seconds;
      bit.vy += 900 * seconds;
      bit.x += bit.vx * seconds;
      bit.y += bit.vy * seconds;
      pen.fillStyle = bit.color;
      pen.globalAlpha = Math.max(0, 1 - bit.age / 0.75);
      pen.beginPath();
      pen.arc(bit.x, bit.y, bit.size, 0, TAU);
      pen.fill();
    }
    pen.globalAlpha = 1;
    sprays = sprays.filter(({ age }) => age < 0.75);
    // The bar gives way under the landing.
    tilt = near(tilt, 0, seconds, 8);
    const bar = host.querySelector<HTMLElement>('[data-bar]');
    if (bar) {
      const dip = Math.abs(tilt) > 0.004;
      bar.style.transform = dip
        ? `translateY(${Math.abs(tilt) * 7}px) rotate(${tilt * 1.5}deg)`
        : '';
      moves ||= dip;
    }
    // Who is here stays awake: it blinks, beats, and looks around.
    return moves || sprays.length > 0 || !still;
  }

  return {
    change(next: NavSettings) {
      const old = settings;
      settings = next;
      if (next.places !== old.places) {
        glasses = next.places.map((_, i) => glasses[i] ?? createGlass(0));
        lives = next.places.map((_, i) => lives[i] ?? 99);
        requestAnimationFrame(measure);
      }
      if (next.at !== old.at && next.at >= 0) {
        if (still || old.at < 0 || stage.size.width === 0) lives[next.at] = 0;
        else {
          // Pressed again in the middle of a leap, it turns around in the air.
          const from = drop ? drop.to : old.at;
          const leap = leapOf(spotOf(from).x, spotOf(next.at).x);
          drop = { from, to: next.at, part: 0, ...leap };
          const left = glasses[old.at];
          if (left) splash(left, 0.5, -70);
          spray(spotOf(from).x, spotOf(from).y - 8, 6, 120, inkOf(next.places, from));
          playSound('whoosh');
        }
      }
      stage.wake();
    },
    destroy() {
      stage.destroy();
      canvas.remove();
    },
  };
}
