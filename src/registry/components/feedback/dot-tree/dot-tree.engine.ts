import { createCanvasStage } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import { growTree, sizeAt, type TreePoint } from './dot-tree.growth';
import type { TreeSeason } from './dot-tree.types';

export interface TreeSettings {
  value: number;
  season: TreeSeason;
  dotSize: number;
  seed: number;
}
type Color = readonly [number, number, number];
/** From the shade to the light. */
const leafColors: Record<TreeSeason, readonly Color[]> = {
  spring: [
    [196, 62, 118],
    [240, 112, 160],
    [255, 178, 204],
  ],
  summer: [
    [22, 110, 62],
    [56, 166, 78],
    [164, 214, 84],
  ],
  autumn: [
    [176, 52, 26],
    [232, 112, 30],
    [255, 190, 60],
  ],
  winter: [
    [104, 142, 190],
    [160, 192, 226],
    [224, 238, 250],
  ],
};
const bark: readonly Color[] = [
  [86, 58, 46],
  [132, 94, 70],
  [188, 142, 104],
];
const ground: readonly Color[] = [
  [40, 92, 58],
  [70, 134, 74],
  [128, 176, 88],
];
const nothing = { change: () => undefined, destroy: () => undefined };
interface Falling {
  x: number;
  y: number;
  right: number;
  tone: number;
  turns: number;
  /** Seconds on the ground. */
  lies: number;
}
function toneOf(colors: readonly Color[], tone: number): Color {
  return (
    colors[Math.max(0, Math.min(colors.length - 1, Math.floor(tone * colors.length)))] ?? [0, 0, 0]
  );
}

/** The tree, the wind in it, and what falls off. */
export function createTree(host: HTMLElement, first: TreeSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'absolute inset-0 size-full';
  host.append(canvas);
  let points: readonly TreePoint[] = growTree(first.seed);
  let grown = still ? first.value : 0;
  let time = 0;
  let wind = 0;
  let shakes = 0;
  let falling: Falling[] = [];
  let nextLeaf = 3;
  let lastX: number | null = null;
  const pointer = { x: -9, y: -9 };
  const frame = {
    columns: 1,
    rows: 1,
    light: new Float32Array(1),
    color: new Float32Array(3),
    weight: new Float32Array(1),
  };

  function drop(count: number) {
    const there = points.filter(({ isLeaf, born }) => isLeaf && born < grown - 0.02);
    for (let i = 0; i < count && there.length > 0 && falling.length < 90; i += 1) {
      const leaf = there[Math.floor(Math.random() * there.length)];
      if (leaf)
        falling.push({
          x: leaf.x * sizeAt(grown),
          y: leaf.y * sizeAt(grown),
          right: wind * 0.3 + (Math.random() - 0.5) * 0.1,
          tone: leaf.tone,
          turns: Math.random() * 6,
          lies: 0,
        });
    }
  }
  const stage = createCanvasStage(host, canvas, {
    resized: layOut,
    paint(seconds) {
      const { pen, size } = stage ?? {};
      if (!pen || !size) return false;
      const { width, height } = size;
      const { columns, rows, light, color, weight } = frame;
      const gap = settings.dotSize;
      time += seconds;
      const goal = Math.max(0, Math.min(1, settings.value));
      grown = still ? goal : near(grown, goal, seconds, 2.1);
      if (Math.abs(goal - grown) < 0.0008) grown = goal;
      wind = near(wind, 0, seconds, 1.3);
      shakes = near(shakes, 0, seconds, 3.2);
      const scale = Math.min(width / 1.24, (height - 34) / 1.04);
      const [footX, footY] = [width / 2, height - 24];
      light.fill(0);
      color.fill(0);
      weight.fill(0);
      const put = (x: number, y: number, tone: Color, much: number, covers = 1) => {
        const column = Math.floor((footX + x * scale) / gap);
        const row = Math.floor((footY - y * scale) / gap);
        if (column < 0 || row < 0 || column >= columns || row >= rows || much <= 0) return;
        const at = row * columns + column;
        light[at] = (light[at] ?? 0) + much;
        weight[at] = (weight[at] ?? 0) + much * covers;
        for (let i = 0; i < 3; i += 1)
          color[at * 3 + i] = (color[at * 3 + i] ?? 0) + (tone[i] ?? 0) * much * covers;
      };
      // A low hill for it to stand on.
      for (let x = -0.62; x <= 0.62; x += gap / scale / 1.5)
        for (let y = -0.05; y <= 0.045 - x * x * 0.22; y += gap / scale / 1.5)
          put(x, y, toneOf(ground, 0.5 + y * 9 - x * 0.3), 0.42 * (1 - (x / 0.66) ** 2));
      const leaves = leafColors[settings.season];
      const breeze = still ? 0 : Math.sin(time * 1.1) * 0.5 + Math.sin(time * 2.3 + 1) * 0.28;
      const whole = sizeAt(grown);
      for (const point of points) {
        const { sways, born, isLeaf, tone } = point;
        const [x, y] = [point.x * whole, point.y * whole];
        const age = (grown - born) * 15;
        if (age <= 0) continue;
        const gust = breeze + wind * 2.4 + Math.sin(time * 34) * shakes * 1.5;
        const flutter = isLeaf && !still ? Math.sin(time * 3.1 + tone * 40 + x * 9) * 0.006 : 0;
        // Brushed aside by the pointer.
        const [awayX, awayY] = [x - pointer.x, y - pointer.y];
        const close = isLeaf ? Math.max(0, 1 - Math.hypot(awayX, awayY) / 0.13) * 0.07 : 0;
        put(
          x + gust * sways + flutter + Math.sign(awayX) * close,
          y - Math.abs(gust) * sways * 0.22 + flutter * 0.6 + Math.sign(awayY) * close,
          toneOf(isLeaf ? leaves : bark, tone),
          Math.min(1, age) * (isLeaf ? 0.42 : 0.5),
          isLeaf ? 5 : 1,
        );
      }
      nextLeaf -= seconds;
      if (nextLeaf < 0 && !still) {
        nextLeaf = 0.7 + Math.random() * 1.8;
        drop(1);
      }
      for (const leaf of falling) {
        if (leaf.y > 0.035 - leaf.x ** 2 * 0.22) {
          leaf.turns += seconds * 4;
          leaf.right = near(leaf.right, wind * 0.5 + Math.sin(leaf.turns) * 0.17, seconds, 4);
          leaf.x += leaf.right * seconds;
          leaf.y -= (0.17 + Math.cos(leaf.turns * 2) * 0.06) * seconds;
        } else leaf.lies += seconds;
        put(leaf.x, leaf.y, toneOf(leaves, leaf.tone), Math.max(0, 0.85 - leaf.lies * 0.3));
      }
      falling = falling.filter(({ lies }) => lies < 2.8);

      pen.clearRect(0, 0, width, height);
      for (let row = 0; row < rows; row += 1)
        for (let column = 0; column < columns; column += 1) {
          const at = row * columns + column;
          const much = light[at] ?? 0;
          if (much < 0.05) continue;
          const part = (i: number) => Math.round((color[at * 3 + i] ?? 0) / (weight[at] ?? 1));
          pen.fillStyle = `rgb(${part(0)} ${part(1)} ${part(2)})`;
          pen.beginPath();
          pen.arc(
            (column + 0.5) * gap,
            (row + 0.5) * gap,
            gap * 0.47 * Math.min(1, 0.34 + much * 0.62),
            0,
            7,
          );
          pen.fill();
        }
      return !still;
    },
  });
  function layOut() {
    if (!stage) return;
    frame.columns = Math.ceil(stage.size.width / settings.dotSize);
    frame.rows = Math.ceil(stage.size.height / settings.dotSize);
    frame.light = new Float32Array(frame.columns * frame.rows);
    frame.weight = new Float32Array(frame.columns * frame.rows);
    frame.color = new Float32Array(frame.columns * frame.rows * 3);
  }
  if (!stage) {
    canvas.remove();
    return nothing;
  }
  const { signal } = stage;
  host.addEventListener(
    'pointermove',
    (event) => {
      const { x, y } = stage.placeOf(event);
      const { width, height } = stage.size;
      const scale = Math.min(width / 1.24, (height - 34) / 1.04);
      pointer.x = (x - width / 2) / scale;
      pointer.y = (height - 24 - y) / scale;
      if (lastX !== null) wind = Math.max(-1.1, Math.min(1.1, wind + (x - lastX) * 0.006));
      lastX = x;
    },
    { signal },
  );
  host.addEventListener(
    'pointerleave',
    () => {
      Object.assign(pointer, { x: -9, y: -9 });
      lastX = null;
    },
    { signal },
  );
  host.addEventListener(
    'pointerdown',
    () => {
      if (still || grown < 0.1) return;
      shakes = 1;
      playSound('whoosh');
      drop(Math.round(26 * grown));
    },
    { signal },
  );

  return {
    change(next: TreeSettings) {
      if (next.seed !== settings.seed) {
        points = growTree(next.seed);
        falling = [];
        if (!still) grown = 0;
      }
      const isResized = next.dotSize !== settings.dotSize;
      settings = next;
      if (isResized) layOut();
      stage.wake();
    },
    destroy() {
      stage.destroy();
      canvas.remove();
    },
  };
}
