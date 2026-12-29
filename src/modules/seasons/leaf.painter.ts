import { breathe } from './leaf.breeze';
import {
  createFall,
  distanceLook,
  poseOf,
  sink,
  startAt,
  thrownLeaf,
  type Leaf,
} from './leaf.fall';
import type { LeafSeason, Theme } from './leaf.shapes';
import { createLeaves } from './leaf.sprite';
import { openSky, type Toss } from './leaf.toss';
import { blow, burst } from './leaf.wind';
import { followPointer } from './seasons.pointer';

/** The most leaves that can be in the air on top of the usual ones. */
const MOST_THROWN = 40;
/** Kept free for clicks, so one still does something right after a pile was swept up. */
const KEPT_FOR_CLICKS = 21;

interface LeafOptions {
  season: LeafSeason;
  theme: Theme;
  density: number;
  /** From 0 to 1. Behind text the leaves are fainter. */
  strength: number;
  moving: boolean;
}

/** The leaves stay the same ones when the theme changes or they are paused. */
export interface LeafMemory {
  leaves: Leaf[];
  time: number;
  size: string;
}

/** Lets leaves fall in the element around the canvas. Call the result to stop. */
export function paintLeaves(
  canvas: HTMLCanvasElement,
  { season, theme, density, strength, moving }: LeafOptions,
  memory: LeafMemory,
): () => void {
  const pen = canvas.getContext('2d');
  const parent = canvas.parentElement;
  if (!pen || !parent) return () => undefined;
  const leafOf = createLeaves(season, theme);
  let ratio = 1;
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  const pointer = moving ? followPointer(click) : null;
  const closeSky = moving ? openSky((toss) => take(toss)) : null;

  function draw() {
    if (!pen) return;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.imageSmoothingEnabled = false;
    for (const leaf of memory.leaves) {
      const { x, y, angle, open } = poseOf(leaf, memory.time, width);
      const picture = leafOf({ ...leaf, angle, open });
      const { block, clear } = distanceLook(leaf.depth);
      const size = picture.width * block;
      pen.globalAlpha = strength * clear;
      pen.drawImage(picture, x - size / 2, y - size / 2, size, size);
    }
    pen.globalAlpha = 1;
  }

  /** Client coordinates to the ones of this canvas, or null when the point is not on it. */
  function place(x: number, y: number) {
    const box = canvas.getBoundingClientRect();
    const at = { x: x - box.left, y: y - box.top };
    const inside = at.x >= 0 && at.x <= width && at.y >= 0 && at.y <= height + 20;
    return inside ? at : null;
  }

  function take(toss: Toss, most = MOST_THROWN): boolean {
    const at = place(toss.x, toss.y);
    if (!at) return false;
    const room = most - memory.leaves.filter(({ once }) => once).length;
    for (let count = 0; count < Math.min(room, toss.count); count += 1) {
      const leaf = thrownLeaf({ ...toss, x: at.x / width, y: at.y }, Math.random);
      memory.leaves.push(startAt(leaf, at, memory.time, width));
    }
    return true;
  }

  function click(x: number, y: number) {
    const at = place(x, y);
    if (!at) return;
    for (const leaf of memory.leaves) burst(leaf, poseOf(leaf, memory.time, width), at.x, at.y);
    take({ x, y, vx: 0, vy: -190, count: 7 }, MOST_THROWN + KEPT_FOR_CLICKS);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    // After a pause in another tab, carry on instead of jumping ahead.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    memory.time += seconds;
    const gust = pointer?.read(seconds);
    const at = gust && place(gust.x, gust.y);
    if (gust && at) {
      const [moveX, moveY] = [at.x - gust.x, at.y - gust.y];
      const here = { ...gust, ...at, fromX: gust.fromX + moveX, fromY: gust.fromY + moveY };
      for (const leaf of memory.leaves) blow(leaf, poseOf(leaf, memory.time, width), here);
    }
    for (const leaf of memory.leaves) breathe(leaf, memory.time, seconds);
    for (const leaf of memory.leaves) sink(leaf, seconds, { width, height }, Math.random);
    if (memory.leaves.some(({ once, y }) => once && y > height + 60)) {
      memory.leaves = memory.leaves.filter(({ once, y }) => !once || y <= height + 60);
    }
    draw();
  }

  const resized = new ResizeObserver(() => {
    width = parent.clientWidth;
    height = parent.clientHeight;
    ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const size = `${season} ${width} ${height}`;
    if (memory.size !== size) {
      memory.leaves = createFall({ width, height }, density, Math.random);
      memory.size = size;
    }
    draw();
  });
  resized.observe(parent);

  // Rest while the leaves are not on screen.
  const view = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!moving || !entry?.isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  view.observe(parent);

  return () => {
    cancelAnimationFrame(frame);
    resized.disconnect();
    view.disconnect();
    pointer?.stop();
    closeSky?.();
  };
}
