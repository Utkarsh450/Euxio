import { addFlake, type Heap } from './seasons.heap';

/** One block of snow on the ground, in pixels. The falling flakes are made of blocks this size. */
export const BLOCK = 3;

/** One column more than fits, so the last one reaches the edge of the page. */
export const groundSize = (width: number) => Math.ceil(width / BLOCK) + 1;

/** The same flakes that fall, lying on the snow. */
const flakes = [
  ['.x.', 'xxx', '.x.'],
  ['x...x', '.x.x.', '..x..', '.x.x.', 'x...x'],
  ['x..x..x', '.x.x.x.', '..xxx..', 'xxxxxxx', '..xxx..', '.x.x.x.', 'x..x..x'],
];
/** Blocks between two places where a flake may lie. */
const SPACING = 19;
/** An even pattern for mixing two colors without a smooth blend. */
const pattern = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

type Color = readonly [red: number, green: number, blue: number];
const colors: Record<'dark' | 'light', Record<'top' | 'deep' | 'far' | 'flake', Color>> = {
  dark: { top: [255, 255, 255], deep: [132, 152, 186], far: [52, 60, 76], flake: [214, 224, 240] },
  light: {
    top: [206, 224, 245],
    deep: [143, 180, 220],
    far: [229, 238, 249],
    flake: [127, 163, 207],
  },
};

/** The same number for the same place, so a flake does not jump when the snow grows. */
function chance(place: number) {
  const value = Math.sin(place * 78.233 + 1.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Long low dunes from one side of the page to the other. Heights are in blocks. */
export function createGround(width: number, random: () => number): Heap {
  const size = groundSize(width);
  const [a, b, c] = [random() * 6.28, random() * 6.28, random() * 6.28];
  const limits = Float32Array.from({ length: size }, (_, column) => {
    const x = column * BLOCK;
    return 10 + 4 * Math.sin(x / 210 + a) + 2 * Math.sin(x / 83 + b) + 0.8 * Math.sin(x / 19 + c);
  });
  return { limits, heights: limits.map((limit) => limit * 0.75), drops: new Float32Array(size) };
}

export const growGround = (heap: Heap, column: number) => addFlake(heap, column, 2);

/** Every block of the ground as image data: four numbers for each block. */
export function groundPixels(heap: Heap, rows: number, theme: keyof typeof colors) {
  const { top, deep, far, flake } = colors[theme];
  const columns = heap.heights.length;
  const data = new Uint8ClampedArray(columns * rows * 4);
  /** `up` counts from the bottom of the page. */
  const set = (column: number, up: number, color: Color) => {
    if (column < 0 || column >= columns || up < 0 || up >= rows) return;
    data.set([...color, 255], ((rows - 1 - up) * columns + column) * 4);
  };
  const heightAt = (column: number) => Math.max(1, Math.round(heap.heights[column] ?? 0));

  for (let column = 0; column < columns; column += 1) {
    // Another row of dunes, further back.
    const back = Math.round((heap.limits[columns - 1 - column] ?? 0) + 3);
    for (let up = 0; up < back; up += 1) set(column, up, far);
  }
  for (let place = 0; place * SPACING < columns; place += 1) {
    const shape = flakes[Math.floor(chance(place) * 5)];
    const left = Math.floor((place + chance(place + 0.5) * 0.6) * SPACING);
    // Flakes sink a little into the snow.
    const foot = heightAt(left + 2) - 2;
    shape?.forEach((line, row) =>
      line.split('').forEach((block, at) => {
        if (block === 'x') set(left + at, foot + shape.length - 1 - row, flake);
      }),
    );
  }
  for (let column = 0; column < columns; column += 1) {
    const height = heightAt(column);
    for (let up = 0; up < height; up += 1) {
      const depth = (height - 1 - up) / 11;
      const step = ((pattern[(up % 4) * 4 + (column % 4)] ?? 0) + 0.5) / 16;
      set(column, up, depth > step ? deep : top);
    }
    // A few loose blocks on top.
    if (chance(column + 0.25) > 0.88) set(column, height, top);
  }
  return data;
}

/** The canvas has one pixel for each block. The browser enlarges it without smoothing. */
export function drawGround(canvas: HTMLCanvasElement, heap: Heap, theme: keyof typeof colors) {
  const image = canvas.getContext('2d')?.createImageData(canvas.width, canvas.height);
  if (!image) return;
  image.data.set(groundPixels(heap, canvas.height, theme));
  canvas.getContext('2d')?.putImageData(image, 0, 0);
}
