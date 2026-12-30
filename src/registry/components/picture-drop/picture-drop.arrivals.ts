export interface Scene {
  ctx: CanvasRenderingContext2D;
  /** Already cut to the size of the box. */
  picture: CanvasImageSource;
  width: number;
  height: number;
  /** Where it was dropped. */
  x: number;
  y: number;
  /** From there to the furthest corner. */
  reach: number;
  /** Room around the box for things that fly past its edge. */
  margin: number;
  /** Of the round corners. */
  radius: number;
  /** Pixels of the canvas for one of the page. */
  sharp: number;
}

const limit = (value: number) => Math.min(1, Math.max(0, value));
const out = (part: number) => 1 - (1 - part) ** 3;
/** Goes a little too far and comes back. */
const outBack = (part: number) => 1 + 2.4 * (part - 1) ** 3 + 1.4 * (part - 1) ** 2;
/** The same numbers every time, so a frame never flickers. */
export const chance = (seed: number) => {
  const mixed = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return mixed - Math.floor(mixed);
};
/** The time of one part, when `delay` of all the time is spent waiting. */
export const turn = (time: number, delay: number, wait: number) =>
  limit((time - delay * wait) / (1 - wait));

const BLOTS = 110;
/** Blots of ink that grow into each other, with a wet rim. */
export function ink({ ctx, picture, x, y, reach }: Scene, time: number) {
  const blots = (extra: number) => {
    ctx.beginPath();
    const heart = reach * 1.04 * time ** 2.1 * extra;
    ctx.arc(x, y, heart, 0, Math.PI * 2);
    for (let i = 0; i < BLOTS; i += 1) {
      const far = Math.sqrt((i + 0.5) / BLOTS);
      const angle = i * 2.39996 + chance(i) * 0.7;
      const grown = out(turn(time, far * 0.9 + chance(i + 7) * 0.1, 0.62));
      if (grown === 0) continue;
      const size = reach * (0.07 + 0.12 * chance(i + 31)) * grown * extra;
      const [px, py] = [x + Math.cos(angle) * far * reach, y + Math.sin(angle) * far * reach];
      ctx.moveTo(px + size, py);
      ctx.arc(px, py, size, 0, Math.PI * 2);
    }
  };
  for (const [extra, alpha] of [
    [1.12, 0.4],
    [1, 1],
  ] as const) {
    ctx.save();
    blots(extra);
    ctx.clip();
    ctx.globalAlpha = alpha;
    ctx.drawImage(picture, 0, 0);
    ctx.restore();
  }
}

/** Bands from above and below, then bands from the sides that go over and under them. */
export function weave({ ctx, picture, width, height, x, y }: Scene, time: number) {
  const columns = Math.max(4, Math.round(width / (height / 7)));
  const rows = 7;
  const [w, h] = [width / columns, height / rows];
  const shade = 0.34 * (1 - limit((time - 0.72) / 0.28));
  const band = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number) => {
    ctx.drawImage(picture, sx, sy, sw, sh, sx + dx, sy + dy, sw + 0.6, sh + 0.6);
  };
  const edges = (left: number, top: number, w1: number, h1: number, upright: boolean) => {
    if (shade <= 0) return;
    const fill = upright
      ? ctx.createLinearGradient(left, 0, left + w1, 0)
      : ctx.createLinearGradient(0, top, 0, top + h1);
    fill.addColorStop(0, `rgb(0 0 0 / ${shade})`);
    fill.addColorStop(0.25, 'rgb(0 0 0 / 0)');
    fill.addColorStop(0.75, 'rgb(0 0 0 / 0)');
    fill.addColorStop(1, `rgb(0 0 0 / ${shade})`);
    ctx.fillStyle = fill;
    ctx.fillRect(left, top, w1, h1);
  };
  for (let i = 0; i < columns; i += 1) {
    const far = Math.abs((i + 0.5) * w - x) / width;
    const away = (1 - out(turn(time / 0.66, far, 0.45))) * height * (i % 2 ? 1 : -1);
    band(i * w, 0, w, height, 0, away);
    edges(i * w, away, w, height, true);
  }
  for (let j = 0; j < rows; j += 1) {
    const far = Math.abs((j + 0.5) * h - y) / height;
    const come = out(turn((time - 0.3) / 0.7, far, 0.4));
    if (come === 0) continue;
    const away = (1 - come) * width * (j % 2 ? 1 : -1);
    ctx.save();
    ctx.beginPath();
    // Under every second column the band is hidden.
    for (let i = j % 2; i < columns; i += 2) ctx.rect(i * w, j * h, w + 0.6, h + 0.6);
    ctx.clip();
    band(0, j * h, width, h, away, 0);
    edges(away, j * h, width, h, false);
    ctx.restore();
  }
}

const RINGS = 9;
/** A drop in water: the picture lies under the rings that run outwards. */
export function ripple({ ctx, picture, x, y, reach }: Scene, time: number) {
  const front = reach * 1.25 * (1 - (1 - time) ** 1.8);
  const band = reach * 0.34;
  const calm = 1 - limit((time - 0.6) / 0.4);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, front, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(picture, 0, 0);
  for (let ring = 0; ring < RINGS; ring += 1) {
    const inner = front - (band * (ring + 1)) / RINGS;
    const outer = front - (band * ring) / RINGS;
    if (outer <= 0) break;
    const wave = Math.sin((ring / RINGS) * Math.PI * 3);
    const zoom = 1 + wave * 0.09 * (1 - ring / RINGS) * calm;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, outer + 0.5, 0, Math.PI * 2);
    if (inner > 0) ctx.arc(x, y, inner, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(zoom, zoom);
    ctx.drawImage(picture, -x, -y);
    ctx.restore();
    if (wave > 0) {
      ctx.strokeStyle = `rgb(255 255 255 / ${wave * 0.3 * (1 - ring / RINGS) * calm})`;
      ctx.lineWidth = band / RINGS;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, (inner + outer) / 2), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Small stones that turn into their place, the nearest first. */
export function mosaic({ ctx, picture, width, height, x, y, reach }: Scene, time: number) {
  const columns = 14;
  const size = width / columns;
  const rows = Math.ceil(height / size);
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < columns; i += 1) {
      const [mx, my] = [(i + 0.5) * size, (j + 0.5) * size];
      const seed = j * columns + i;
      const far = Math.hypot(mx - x, my - y) / reach;
      const part = turn(time, far * 0.85 + chance(seed) * 0.15, 0.6);
      if (part === 0) continue;
      const come = outBack(part);
      ctx.save();
      ctx.globalAlpha = limit(part * 4);
      ctx.translate(mx, my - (1 - come) * size * 0.8);
      ctx.rotate((1 - come) * (chance(seed + 3) - 0.5) * 2.4);
      ctx.scale(0.25 + 0.75 * come, 0.25 + 0.75 * come);
      // The last row may hang over the edge, and there is no picture there.
      const high = Math.min(size, height - j * size);
      ctx.drawImage(
        picture,
        i * size,
        j * size,
        size,
        high,
        -size / 2,
        -size / 2,
        size + 0.6,
        high + 0.6,
      );
      ctx.restore();
    }
  }
}
