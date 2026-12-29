import { BLOCK, createGround, groundSize, growGround } from './snow.ground';
import { followPointer } from './seasons.pointer';
import { addFlake, COLUMN, createHeap, type Heap } from './seasons.heap';
import type { Material, Pile } from './seasons.material';

/** Seconds between two flakes or leaves landing on the same edge. */
const LANDING = 0.35;
const GLINT = 0.9;

interface Cap {
  canvas: HTMLCanvasElement;
  heap: Heap;
  isGround: boolean;
}
interface Glint {
  cap: Cap;
  column: number;
  age: number;
}

/** Lets snow or leaves pile up slowly on every `SeasonCap` inside `scene`, and on the ground if there is one. */
export function settle(
  scene: HTMLElement,
  ground: HTMLCanvasElement | null,
  { material, moving }: { material: Material; moving: boolean },
  heaps: WeakMap<Element, Heap>,
): () => void {
  const visible = new Set<Element>();
  let caps: Cap[] = [];
  let glint: Glint | null = null;
  let ratio = 1;
  let frame = 0;
  let last = 0;
  /** The piles in which something still moves. */
  const playing = new Set<Cap>();
  let tap: { x: number; y: number } | null = null;
  const pointer =
    moving && material.play
      ? followPointer((x, y) => {
          tap = { x, y };
        })
      : null;

  function draw({ canvas, heap, isGround }: Cap) {
    if (isGround) {
      material.drawGround(canvas, heap);
      return;
    }
    const sparkle = glint?.cap.canvas === canvas && {
      column: glint.column,
      strength: Math.max(0, Math.sin((glint.age / GLINT) * Math.PI)),
    };
    material.drawCap(canvas, heap, { ratio, ...(sparkle && { sparkle }) });
  }

  const view = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    // Rest while nothing that settled is on screen.
    cancelAnimationFrame(frame);
    if (!moving || visible.size === 0) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });

  const find = () => [...scene.querySelectorAll<HTMLCanvasElement>('canvas[data-season-cap]')];

  function measure() {
    ratio = Math.min(window.devicePixelRatio, 2);
    view.disconnect();
    visible.clear();
    playing.clear();
    glint = null;
    caps = [];
    for (const canvas of find()) {
      const parent = canvas.parentElement;
      const width = parent?.offsetWidth ?? 0;
      if (!parent || width === 0) continue;
      const radius = Number.parseFloat(getComputedStyle(parent).borderTopLeftRadius) || 0;
      let heap = heaps.get(canvas);
      if (!heap || heap.heights.length !== Math.floor(width / COLUMN)) {
        heap = createHeap(width, radius, Math.random);
        heaps.set(canvas, heap);
      }
      const height = material.room + Math.ceil(radius) + 6;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.translate = `${-parent.clientLeft}px ${-parent.clientTop - material.room}px`;
      const cap = { canvas, heap, isGround: false };
      caps.push(cap);
      draw(cap);
      view.observe(canvas);
    }
    if (!ground || ground.clientWidth === 0) return;
    let heap = heaps.get(ground);
    if (!heap || heap.heights.length !== groundSize(ground.clientWidth)) {
      heap = createGround(ground.clientWidth, Math.random);
      heaps.set(ground, heap);
    }
    ground.width = heap.heights.length;
    ground.height = Math.round(ground.clientHeight / BLOCK);
    const cap = { canvas: ground, heap, isGround: true };
    caps.push(cap);
    draw(cap);
    view.observe(ground);
  }

  function pileOf({ canvas, heap, isGround }: Cap): Pile {
    const box = canvas.getBoundingClientRect();
    return isGround
      ? {
          heap,
          isGround,
          left: box.left,
          edge: box.bottom,
          column: BLOCK,
          step: BLOCK * 0.62,
          rest: 0.35,
        }
      : {
          heap,
          isGround,
          left: box.left,
          edge: box.top + material.room,
          column: COLUMN,
          step: 1,
          rest: 0,
        };
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    // After a pause in another tab, carry on instead of jumping ahead.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    const changed = new Set<Cap>();
    const shown = caps.filter(({ canvas }) => visible.has(canvas));
    const gust = pointer?.read(seconds) ?? null;
    const touch = { gust, tap, seconds };
    tap = null;
    for (const cap of shown) {
      if (material.play && (touch.gust || touch.tap || playing.has(cap))) {
        if (material.play(pileOf(cap), touch)) {
          changed.add(cap);
          playing.add(cap);
        } else playing.delete(cap);
      }
      // The ground is wide, so more flakes land there.
      if (Math.random() > (seconds / LANDING) * (cap.isGround ? 4 : 1) * material.landings)
        continue;
      const column = Math.floor(Math.random() * cap.heap.heights.length);
      const isHigher = cap.isGround
        ? growGround(cap.heap, column)
        : addFlake(cap.heap, column, 1 + Math.floor(Math.random() * 4));
      // A full pile looks the same, so there is nothing to draw.
      if (isHigher) changed.add(cap);
    }
    if (glint) {
      changed.add(glint.cap);
      glint.age += seconds;
      if (glint.age > GLINT) glint = null;
    } else if (material.glints && Math.random() < seconds * 1.2) {
      const cards = shown.filter(({ isGround }) => !isGround);
      const cap = cards[Math.floor(Math.random() * cards.length)];
      const column = Math.floor(Math.random() * (cap?.heap.heights.length ?? 0));
      if (cap && (cap.heap.heights[column] ?? 0) > 3) glint = { cap, column, age: 0 };
    }
    for (const cap of changed) draw(cap);
  }

  const resized = new ResizeObserver(measure);
  resized.observe(scene);
  // The other tab brings its own cards.
  const swapped = new MutationObserver(() => {
    const found = find();
    const known = caps.filter(({ isGround }) => !isGround);
    if (found.length !== known.length || known.some(({ canvas }, at) => canvas !== found[at]))
      measure();
  });
  swapped.observe(scene, { childList: true, subtree: true });

  return () => {
    cancelAnimationFrame(frame);
    resized.disconnect();
    swapped.disconnect();
    view.disconnect();
    pointer?.stop();
    // The footer stays when you go to a page where nothing falls.
    ground?.getContext('2d')?.clearRect(0, 0, ground.width, ground.height);
  };
}
