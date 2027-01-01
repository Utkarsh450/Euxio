import { chance, turn, type Scene } from './picture-drop.arrivals';

/** Pixels of the screen between two grains, at normal sharpness. */
const GAP = 2.4;
/** How small the cloud is where it begins, compared to the picture. */
const START = 0.16;
/** How far the cloud turns on its way, in radians. */
const TWIST = 2.3;
const WAIT = 0.34;
/** From here on the squares melt into the sharp picture. */
const MELTS = 0.84;

interface Grains {
  count: number;
  gap: number;
  /** One color for each grain, as the canvas keeps it. */
  colors: Uint32Array;
  /** Where each one belongs, seen from the place of the drop. */
  x: Float32Array;
  y: Float32Array;
  delay: Float32Array;
  /** Which way the stream it is in carries it, and how near it is to the eye. */
  driftX: Float32Array;
  driftY: Float32Array;
  near: Float32Array;
  sheet: HTMLCanvasElement;
  pen: CanvasRenderingContext2D;
  image: ImageData;
  dots: Uint32Array;
}

const smooth = (part: number) => part * part * part * (part * (part * 6 - 15) + 10);
/** Quick at first and very soft at the end. */
export const settle = (part: number) => 1 - (1 - part) ** 3.2;

/** Whether a place lies in the picture. Its corners are round. */
export function isInside(x: number, y: number, width: number, height: number, radius: number) {
  const outX = Math.max(radius - x, x - (width - radius), 0);
  const outY = Math.max(radius - y, y - (height - radius), 0);
  return outX === 0 || outY === 0 || Math.hypot(outX, outY) <= radius;
}

function prepare(scene: Scene): Grains | null {
  const { picture, width, height, margin, sharp, radius, reach } = scene;
  const gap = Math.max(2, Math.round(GAP * sharp));
  const [columns, rows] = [Math.ceil(width / gap), Math.ceil(height / gap)];
  const small = document.createElement('canvas');
  Object.assign(small, { width: columns, height: rows });
  const smallPen = small.getContext('2d', { willReadFrequently: true });
  const sheet = document.createElement('canvas');
  Object.assign(sheet, { width: width + margin * 2, height: height + margin * 2 });
  const pen = sheet.getContext('2d');
  if (!smallPen || !pen) return null;
  smallPen.imageSmoothingQuality = 'high';
  smallPen.drawImage(picture, 0, 0, columns, rows);
  let read: Uint32Array;
  try {
    read = new Uint32Array(smallPen.getImageData(0, 0, columns, rows).data.buffer);
  } catch {
    // The browser does not let us read a picture of another website.
    return null;
  }

  const most = columns * rows;
  const image = pen.createImageData(sheet.width, sheet.height);
  const grains: Grains = {
    count: 0,
    gap,
    colors: new Uint32Array(most),
    x: new Float32Array(most),
    y: new Float32Array(most),
    delay: new Float32Array(most),
    driftX: new Float32Array(most),
    driftY: new Float32Array(most),
    near: new Float32Array(most),
    sheet,
    pen,
    image,
    dots: new Uint32Array(image.data.buffer),
  };
  for (let index = 0; index < most; index += 1) {
    const x = (index % columns) * gap;
    const y = Math.floor(index / columns) * gap;
    if (!isInside(x + gap / 2, y + gap / 2, width, height, radius)) continue;
    const at = grains.count;
    const [awayX, awayY] = [x - scene.x, y - scene.y];
    const [u, v] = [x / width, y / height];
    // Neighbors drift together, so streams form instead of noise.
    const stream = Math.sin(u * 5.1 + v * 2.3) * 2.1 + Math.cos(v * 6.2 - u * 3.4) * 1.7;
    const loose = chance(index);
    const push = reach * (0.1 + 0.2 * loose * loose);
    grains.colors[at] = (read[index] ?? 0) | 0xff000000;
    grains.x[at] = awayX;
    grains.y[at] = awayY;
    grains.delay[at] = Math.min(
      1,
      (Math.hypot(awayX, awayY) / reach) * 0.55 + chance(index + 9) * 0.45,
    );
    grains.driftX[at] = Math.cos(stream) * push;
    grains.driftY[at] = Math.sin(stream) * push;
    grains.near[at] = chance(index + 5);
    grains.count += 1;
  }
  return grains;
}

const kept = new WeakMap<Scene, Grains | null>();
function grainsOf(scene: Scene) {
  const known = kept.get(scene);
  if (known !== undefined) return known;
  const grains = prepare(scene);
  kept.set(scene, grains);
  return grains;
}

/** The picture is a cloud of tiny squares. It turns, spreads, and every square finds its place. */
export function pixels(scene: Scene, time: number) {
  const { ctx, picture, x: dropX, y: dropY, margin } = scene;
  const grains = grainsOf(scene);
  if (!grains) {
    ctx.globalAlpha = smooth(time);
    ctx.drawImage(picture, 0, 0);
    ctx.globalAlpha = 1;
    return;
  }
  const { dots, gap, sheet, pen, image } = grains;
  const { width: wide, height: high } = sheet;
  dots.fill(0);
  const [originX, originY] = [dropX + margin, dropY + margin];
  for (let i = 0; i < grains.count; i += 1) {
    const part = turn(time / MELTS, grains.delay[i] ?? 0, WAIT);
    const come = settle(part);
    const open = 1 - come;
    const [goalX, goalY] = [grains.x[i] ?? 0, grains.y[i] ?? 0];
    const spread = START + (1 - START) * come;
    // A swell in the middle of the way carries the outer ones past the edge.
    const swell = Math.sin(Math.PI * come);
    const angle = TWIST * open * open;
    const [cos, sin] = [Math.cos(angle) * spread, Math.sin(angle) * spread];
    const px = originX + goalX * cos - goalY * sin + (grains.driftX[i] ?? 0) * swell;
    const py = originY + goalX * sin + goalY * cos + (grains.driftY[i] ?? 0) * swell;
    const near = grains.near[i] ?? 0;
    const size =
      part >= 1 ? gap : Math.max(1, Math.round(gap * (come + open * (0.35 + near * 0.75))));
    const left = Math.round(px);
    const top = Math.round(py);
    if (left < 0 || top < 0 || left + size > wide || top + size > high) continue;
    const color = grains.colors[i] ?? 0;
    for (let row = 0; row < size; row += 1) {
      const from = (top + row) * wide + left;
      dots.fill(color, from, from + size);
    }
  }
  pen.putImageData(image, 0, 0);
  ctx.globalAlpha = Math.min(1, time / 0.06);
  ctx.drawImage(sheet, -margin, -margin);
  const melt = smooth(Math.max(0, (time - MELTS) / (1 - MELTS)));
  if (melt > 0) {
    ctx.globalAlpha = melt;
    ctx.beginPath();
    ctx.roundRect(0, 0, scene.width, scene.height, scene.radius);
    ctx.save();
    ctx.clip();
    ctx.drawImage(picture, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
