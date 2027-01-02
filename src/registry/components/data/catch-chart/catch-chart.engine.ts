import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { capturePointer } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import {
  isInside,
  scaleOf,
  stack,
  ticksOf,
  type Area,
  type Column,
  type Spot,
} from './catch-chart.layout';
import type { CatchPoint } from './catch-chart.types';

export interface CatchSettings {
  points: readonly CatchPoint[];
  /** What was caught. Empty: the whole cloud. */
  caught: readonly CatchPoint[];
  view: string;
  noun: readonly [string, string];
  formatX: (value: number) => string;
  formatY: (value: number) => string;
  onLoop: (points: readonly CatchPoint[]) => void;
}

type Way = 'rests' | 'whirls' | 'falls' | 'floats';
interface Dot {
  point: CatchPoint;
  home: Spot;
  x: number;
  y: number;
  vx: number;
  vy: number;
  way: Way;
  /** Seconds left in the whirl. */
  waits: number;
  column: number;
  glow: number;
  shown: number;
  color: string;
  /** Its own pace, so no two move alike. */
  pace: number;
}

const BLUE = '#5b8cff';
const EDGE = { left: 42, right: 16, top: 16, bottom: 32 };
const TAU = Math.PI * 2;
const GRAVITY = 1900;
const WHIRLS = 0.62;
/** Brighter than on paper, because here they shine in the dark. */
const lights = ['#5b8cff', '#ff8a3d', '#22d3c5', '#ffc53d', '#ff5c9e', '#4ade80'] as const;
const lightAt = (index: number) => lights[index % lights.length] ?? BLUE;

/** A dot of light with its halo, painted once for each color. */
function createLamps() {
  const lamps = new Map<string, HTMLCanvasElement>();
  return (color: string) => {
    const known = lamps.get(color);
    if (known) return known;
    const picture = document.createElement('canvas');
    picture.width = 64;
    picture.height = 64;
    const pen = picture.getContext('2d');
    if (pen) {
      const light = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
      light.addColorStop(0, `${color}b0`);
      light.addColorStop(0.3, `${color}44`);
      light.addColorStop(1, `${color}00`);
      pen.fillStyle = light;
      pen.fillRect(0, 0, 64, 64);
    }
    lamps.set(color, picture);
    return picture;
  };
}

/** Draws the cloud, the loop, and the columns. Every dot is the same dot all along. */
export function createCatch({ host, canvas, settings: first, still }: EngineParts<CatchSettings>) {
  let settings = first;
  let dots: Dot[] = [];
  let loop: Spot[] = [];
  let isDrawing = false;
  /** The frame that the arrow keys move. */
  let frame: { x: number; y: number; size: number } | null = null;
  let inLoop = 0;
  let columns: Column[] = [];
  let sorted = 0;
  let cell = 6;
  let time = 0;
  /** Where the whirl turns, and the ring that runs out from it. */
  let eye: Spot = { x: 0, y: 0 };
  let ring = 9;
  let hover: Spot | null = null;
  let lastSound = 0;
  const lampOf = createLamps();
  const made = createCanvasStage(host, canvas, { paint, resized: () => lay(true) });
  if (!made) return null;
  const stage = made;
  const area = (): Area => ({
    left: EDGE.left,
    top: EDGE.top,
    width: Math.max(1, stage.size.width - EDGE.left - EDGE.right),
    height: Math.max(1, stage.size.height - EDGE.top - EDGE.bottom),
  });
  const scales = () => {
    const { left, top, width, height } = area();
    return {
      x: scaleOf(
        settings.points.map(({ x }) => x),
        left,
        left + width,
      ),
      y: scaleOf(
        settings.points.map(({ y }) => y),
        top + height,
        top,
      ),
    };
  };

  /** Gives every dot its place. `now` puts them there at once. */
  function lay(now: boolean) {
    const { x, y } = scales();
    const known = new Map(dots.map((dot) => [dot.point.id, dot]));
    const room = area();
    const stacked = stack(settings.caught, settings.view, {
      ...room,
      top: room.top + 26,
      height: room.height - 26,
    });
    const isSorted = settings.caught.length > 0;
    if (isSorted) ({ columns, cell } = stacked);
    dots = settings.points.map((point) => {
      const spot = stacked.spots.get(point.id);
      const home = spot ?? { x: x.at(point.x), y: y.at(point.y) };
      const color = spot ? lightAt(spot.column) : BLUE;
      const column = spot?.column ?? -1;
      const old = known.get(point.id);
      if (!old || now || still)
        return {
          point,
          home,
          ...home,
          vx: 0,
          vy: 0,
          way: 'rests',
          waits: 0,
          column,
          glow: spot ? 1 : 0,
          shown: old?.shown ?? 1,
          color,
          pace: old?.pace ?? Math.random(),
        };
      const isMoving = Math.hypot(old.home.x - home.x, old.home.y - home.y) > 0.5;
      if (isMoving && spot && old.column < 0) {
        // Just caught: first it is swept around with all the others.
        old.way = 'whirls';
        old.waits = WHIRLS + old.pace * 0.5;
      } else if (isMoving && spot) hop(old, home);
      else if (isMoving) old.way = 'floats';
      return Object.assign(old, { point, home, color, column });
    });
  }
  /** Throws a dot just high enough to come down on its place. */
  function hop(dot: Dot, to: Spot) {
    const top = Math.min(dot.y, to.y) - 14 - dot.pace * 62;
    const up = Math.sqrt(2 * GRAVITY * Math.max(1, dot.y - top));
    const seconds = up / GRAVITY + Math.sqrt((2 * (to.y - top)) / GRAVITY);
    dot.vy = -up;
    dot.vx = (to.x - dot.x) / seconds;
    dot.way = 'falls';
  }
  function moveDot(dot: Dot, seconds: number) {
    const { home } = dot;
    if (dot.way === 'whirls') {
      dot.waits -= seconds;
      const [x, y] = [dot.x - eye.x, dot.y - eye.y];
      const far = Math.hypot(x, y) || 1;
      // Around the eye, and toward a ring of its own around it.
      const ringed = 10 + dot.pace * 74;
      const fast = 330 + (1 - dot.pace) * 260;
      const pull = (ringed - far) * 15;
      const hold = 1 - Math.exp(-seconds * 11);
      dot.vx += ((-y / far) * fast + (x / far) * pull - dot.vx) * hold;
      dot.vy += ((x / far) * fast * 0.62 + (y / far) * pull - dot.vy) * hold;
      if (dot.waits <= 0) hop(dot, home);
    } else if (dot.way === 'falls') {
      dot.vy += GRAVITY * seconds;
      // Nearly there, it is led to its own place.
      if (dot.vy > 0) dot.x += (home.x - dot.x) * (1 - Math.exp(-seconds * 9));
    } else if (dot.way === 'floats') {
      const stiff = 46 + dot.pace * 70;
      dot.vx += ((home.x - dot.x) * stiff - dot.vx * 11) * seconds;
      dot.vy += ((home.y - dot.y) * stiff - dot.vy * 11) * seconds;
      const isHome =
        Math.hypot(home.x - dot.x, home.y - dot.y) + Math.hypot(dot.vx, dot.vy) * 0.05 < 0.25;
      if (isHome) Object.assign(dot, { ...home, vx: 0, vy: 0, way: 'rests' });
    }
    dot.x += dot.vx * seconds;
    dot.y += dot.vy * seconds;
    if (dot.way === 'falls' && dot.vy > 0 && dot.y >= home.y) {
      dot.y = home.y;
      if (dot.vy > 150) {
        dot.vy *= -0.3;
        dot.vx *= 0.2;
        if (time - lastSound > 0.07) {
          lastSound = time;
          playSound('tick', Math.floor(dot.pace * 6));
        }
      } else Object.assign(dot, { ...home, vx: 0, vy: 0, way: 'rests' });
    }
  }

  function paintAxes(alpha: number) {
    if (alpha < 0.01) return;
    const { pen } = stage;
    const { left, top, width, height } = area();
    const { x, y } = scales();
    pen.globalAlpha = alpha;
    pen.textBaseline = 'middle';
    for (const value of ticksOf(y.low, y.high, 4)) {
      const at = y.at(value);
      pen.globalAlpha = alpha * 0.09;
      pen.fillRect(left, Math.round(at), width, 1);
      pen.globalAlpha = alpha * 0.66;
      pen.textAlign = 'right';
      pen.fillText(settings.formatY(value), left - 8, at);
    }
    pen.textAlign = 'center';
    for (const value of ticksOf(x.low, x.high, Math.max(3, Math.min(7, width / 80))))
      pen.fillText(settings.formatX(value), x.at(value), top + height + 16);
  }
  function paintColumns(alpha: number) {
    if (alpha < 0.01) return;
    const { pen } = stage;
    const { top, height, left, width } = area();
    pen.globalAlpha = alpha * 0.14;
    pen.fillRect(left, top + height + 1, width, 1);
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    const font = pen.font;
    const there = columns.map(() => 0);
    for (const dot of dots) {
      if (dot.column < 0 || dot.way !== 'rests') continue;
      there[dot.column] = (there[dot.column] ?? 0) + 1;
    }
    // A column is as tall as what has landed in it.
    const tops = columns.map(({ width: wide }, index) => {
      const across = Math.max(1, Math.round(wide / cell));
      return top + height - Math.ceil((there[index] ?? 0) / across) * cell;
    });
    for (const [index, { name, x }] of columns.entries()) {
      const color = lightAt(index);
      const light = pen.createLinearGradient(0, top + height, 0, (tops[index] ?? 0) - 10);
      light.addColorStop(0, `${color}38`);
      light.addColorStop(1, `${color}00`);
      pen.fillStyle = light;
      pen.globalAlpha = alpha;
      const wide = (columns[index]?.width ?? 0) + 18;
      pen.fillRect(
        x - wide / 2,
        (tops[index] ?? 0) - 10,
        wide,
        top + height - (tops[index] ?? 0) + 10,
      );
      pen.fillStyle = stage.ink();
      pen.globalAlpha = alpha * 0.7;
      pen.fillText(name, x, top + height + 16, width / columns.length - 4);
      pen.globalAlpha = alpha;
      pen.font = font.replace(/^\d+ \d+px/, '600 15px');
      pen.fillText(String(there[index] ?? 0), x, (tops[index] ?? 0) - 18);
      pen.font = font;
    }
  }
  function paintLoop() {
    const shape = shapeNow();
    if (shape.length < 2) return;
    const { pen, size } = stage;
    pen.beginPath();
    for (const { x, y } of shape) pen.lineTo(x, y);
    pen.closePath();
    pen.fillStyle = BLUE;
    pen.globalAlpha = 0.09;
    pen.fill();
    pen.lineJoin = 'round';
    pen.lineCap = 'round';
    pen.globalCompositeOperation = 'lighter';
    // A tube of light: wide and faint, then thin and white.
    for (const [wide, color, alpha] of [
      [13, BLUE, 0.1],
      [7, BLUE, 0.22],
      [3, '#8fb2ff', 0.9],
      [1.1, '#ffffff', 1],
    ] as const) {
      pen.globalAlpha = alpha * (0.9 + Math.sin(time * 40) * 0.05);
      pen.strokeStyle = color;
      pen.lineWidth = wide;
      pen.stroke();
    }
    pen.globalCompositeOperation = 'source-over';
    pen.globalAlpha = 1;
    const words = `${inLoop} ${settings.noun[inLoop === 1 ? 0 : 1]}`;
    const wide = pen.measureText(words).width + 18;
    const end = shape.at(-1) ?? { x: 0, y: 0 };
    const x = Math.max(2, Math.min(size.width - wide - 2, end.x + 12));
    const y = Math.max(2, end.y - 32);
    pen.fillStyle = stage.ink();
    pen.beginPath();
    pen.roundRect(x, y, wide, 24, 12);
    pen.fill();
    pen.globalCompositeOperation = 'destination-out';
    pen.textAlign = 'left';
    pen.textBaseline = 'middle';
    pen.fillText(words, x + 9, y + 12.5);
    pen.globalCompositeOperation = 'source-over';
  }

  function shapeNow(): readonly Spot[] {
    if (!frame) return loop;
    const { x, y, size } = frame;
    return [
      { x: x - size, y: y - size },
      { x: x - size, y: y + size },
      { x: x + size, y: y + size },
      { x: x + size, y: y - size },
    ];
  }

  function paint(seconds: number): boolean {
    time += seconds;
    ring += seconds;
    const { pen, size } = stage;
    const isSorted = settings.caught.length > 0;
    const shape = shapeNow();
    sorted = still ? Number(isSorted) : near(sorted, Number(isSorted), seconds, 5);
    let moves = Math.abs(sorted - Number(isSorted)) > 0.004 || ring < 1;
    if (!moves) sorted = Number(isSorted);
    pen.clearRect(0, 0, size.width, size.height);
    pen.fillStyle = stage.ink();
    pen.font = `500 11px ${getComputedStyle(canvas).fontFamily}`;
    paintAxes(1 - sorted);
    paintColumns(sorted);
    if (ring < 0.8) {
      const part = ring / 0.8;
      pen.globalAlpha = (1 - part) ** 2 * 0.8;
      pen.strokeStyle = '#a9c3ff';
      pen.lineWidth = 2.4 * (1 - part) + 0.3;
      pen.beginPath();
      pen.arc(eye.x, eye.y, 24 + 120 * (1 - (1 - part) ** 2), 0, TAU);
      pen.stroke();
    }
    const chosen = new Set(settings.caught);
    inLoop = 0;
    const steps = Math.max(1, Math.ceil(seconds * 120));
    for (const dot of dots) {
      const isChosen = chosen.has(dot.point);
      const isIn = !isSorted && shape.length > 2 && isInside(shape, dot.home);
      if (isIn) inLoop += 1;
      const glow = isChosen || isIn ? 1 : 0;
      const shown = isSorted && !isChosen ? 0.13 : 1;
      dot.glow = still ? glow : near(dot.glow, glow, seconds, 20);
      dot.shown = still ? shown : near(dot.shown, shown, seconds, 7);
      if (Math.abs(dot.glow - glow) + Math.abs(dot.shown - shown) > 0.01) moves = true;
      if (dot.way !== 'rests') {
        moves = true;
        for (let step = 0; step < steps; step += 1) moveDot(dot, seconds / steps);
      }
      let { x, y } = dot;
      // The cloud gives way to the ring, and to the pointer.
      if (!isChosen && ring < 0.8) {
        const far = Math.hypot(x - eye.x, y - eye.y) || 1;
        const front = 24 + 120 * (1 - (1 - ring / 0.8) ** 2);
        const push = 15 * Math.exp(-(((far - front) / 34) ** 2)) * (1 - ring / 0.8);
        x += ((x - eye.x) / far) * push;
        y += ((y - eye.y) / far) * push;
      }
      if (hover && !isSorted && !still) {
        const far = Math.hypot(x - hover.x, y - hover.y) || 1;
        const push = 9 * Math.exp(-((far / 34) ** 2));
        x += ((x - hover.x) / far) * push;
        y += ((y - hover.y) / far) * push;
      }
      const big = isChosen ? 2.9 + (cell * 0.43 - 2.9) * sorted : 2 + dot.glow * 0.9;
      pen.globalCompositeOperation = 'lighter';
      const fast = Math.hypot(dot.vx, dot.vy);
      if (fast > 60) {
        // What moves fast leaves a streak.
        pen.globalAlpha = Math.min(0.55, fast / 900);
        pen.strokeStyle = dot.color;
        pen.lineWidth = big * 1.5;
        pen.lineCap = 'round';
        pen.beginPath();
        pen.moveTo(x, y);
        pen.lineTo(x - dot.vx * 0.032, y - dot.vy * 0.032);
        pen.stroke();
      }
      const halo = big * (isChosen ? 4.6 : 5.4);
      pen.globalAlpha = dot.shown * (0.18 + dot.glow * 0.62);
      pen.drawImage(
        lampOf(dot.glow > 0.4 ? dot.color : '#9fb0d8'),
        x - halo / 2,
        y - halo / 2,
        halo,
        halo,
      );
      pen.globalCompositeOperation = 'source-over';
      pen.globalAlpha = dot.shown * (0.5 + dot.glow * 0.5);
      pen.fillStyle = dot.glow > 0.4 ? dot.color : '#a8b2c8';
      pen.beginPath();
      pen.arc(x, y, big, 0, TAU);
      pen.fill();
      if (dot.glow > 0.4) {
        pen.globalAlpha = dot.shown * 0.6;
        pen.fillStyle = '#ffffff';
        pen.beginPath();
        pen.arc(x - big * 0.28, y - big * 0.3, big * 0.34, 0, TAU);
        pen.fill();
      }
    }
    pen.globalAlpha = 1;
    if (!isSorted) paintLoop();
    return moves || isDrawing;
  }

  function finish() {
    const shape = shapeNow();
    const found = dots.filter(({ home }) => isInside(shape, home)).map(({ point }) => point);
    isDrawing = false;
    if (found.length > 0) {
      const inside = dots.filter(({ home }) => isInside(shape, home));
      const sum = inside.reduce((all, { home }) => ({ x: all.x + home.x, y: all.y + home.y }), {
        x: 0,
        y: 0,
      });
      eye = { x: sum.x / inside.length, y: sum.y / inside.length };
      ring = 0;
    }
    loop = [];
    frame = null;
    stage.wake();
    if (found.length > 0) settings.onLoop(found);
  }

  const { signal } = stage;
  const isBusy = () => settings.caught.length > 0;
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || isBusy()) return;
      capturePointer(host, event.pointerId);
      frame = null;
      isDrawing = true;
      loop = [stage.placeOf(event)];
      stage.wake();
    },
    { signal },
  );
  host.addEventListener(
    'pointermove',
    (event) => {
      const spot = stage.placeOf(event);
      hover = event.pointerType === 'mouse' ? spot : null;
      if (!isDrawing) {
        if (!isBusy()) stage.wake();
        return;
      }
      const last = loop.at(-1);
      if (last && Math.hypot(spot.x - last.x, spot.y - last.y) < 3) return;
      loop.push(spot);
      stage.wake();
    },
    { signal },
  );
  host.addEventListener(
    'pointerleave',
    () => {
      hover = null;
      stage.wake();
    },
    { signal },
  );
  host.addEventListener('pointerup', () => isDrawing && finish(), { signal });
  host.addEventListener(
    'pointercancel',
    () => {
      isDrawing = false;
      loop = [];
      stage.wake();
    },
    { signal },
  );

  return {
    change(next: CatchSettings) {
      const isSame =
        next.points === settings.points &&
        next.caught === settings.caught &&
        next.view === settings.view;
      settings = next;
      if (stage.size.width === 0) return;
      if (!isSame) lay(false);
      stage.wake();
    },
    /** Moves the frame of the keyboard. Returns whether the key was for it. */
    press(key: string): boolean {
      if (isBusy()) return false;
      const { left, top, width, height } = area();
      const ways: Readonly<Record<string, readonly [number, number, number]>> = {
        ArrowLeft: [-18, 0, 0],
        ArrowRight: [18, 0, 0],
        ArrowUp: [0, -18, 0],
        ArrowDown: [0, 18, 0],
        '+': [0, 0, 10],
        '=': [0, 0, 10],
        '-': [0, 0, -10],
      };
      if (key === 'Escape' && frame) {
        frame = null;
        stage.wake();
        return true;
      }
      if (key === 'Enter' || key === ' ') {
        if (frame) finish();
        return true;
      }
      const way = ways[key];
      if (!way) return false;
      const now = frame ?? { x: left + width / 2, y: top + height / 2, size: 44 };
      frame = {
        x: Math.max(left, Math.min(left + width, now.x + (frame ? way[0] : 0))),
        y: Math.max(top, Math.min(top + height, now.y + (frame ? way[1] : 0))),
        size: Math.max(14, Math.min(height / 2, now.size + way[2])),
      };
      stage.wake();
      return true;
    },
    leave() {
      frame = null;
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
