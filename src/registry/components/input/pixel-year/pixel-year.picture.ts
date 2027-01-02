import {
  groundAt,
  hash,
  HIGH,
  hillsAt,
  LIGHT,
  noise,
  RAIL,
  SEA,
  settle,
  signs,
  WIDE,
  type Tree,
} from './pixel-year.land';
import { course, nearTo, palettes, through } from './pixel-year.months';

type Color = readonly [number, number, number];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16);
const fromHex = (hex: string): Color => [channel(hex, 1), channel(hex, 3), channel(hex, 5)];
const colors = palettes.map((palette) => palette.map(fromHex));
/** Shades between dark and light. Few, so the dots between them can be seen. */
const SHADES = 7;
const bayer = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((one) => (one + 0.5) / 64);
export const ditherAt = (x: number, y: number) => bayer[(y & 7) * 8 + (x & 7)] ?? 0.5;

/** Where the sign of a month is on the rail. */
export const signAt = (month: number) => 17 + month * ((WIDE - 34) / 11);

/** Writes the short names once, as masks of large pixels. */
export function masksOf(words: readonly string[], font: string): readonly Uint8Array[] {
  const canvas = document.createElement('canvas');
  canvas.width = WIDE;
  canvas.height = HIGH;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  return words.map((word) => {
    const mask = new Uint8Array(WIDE * HIGH);
    if (!pen) return mask;
    pen.clearRect(0, 0, WIDE, HIGH);
    let size = 66;
    do {
      size -= 2;
      pen.font = `900 ${size}px ${font}`;
    } while (size > 12 && pen.measureText(word).width > 132);
    pen.textBaseline = 'alphabetic';
    pen.fillText(word, 8, 23 + size * 0.73);
    const { data } = pen.getImageData(0, 0, WIDE, HIGH);
    for (let i = 0; i < mask.length; i += 1) mask[i] = (data[i * 4 + 3] ?? 0) > 120 ? 1 : 0;
    return mask;
  });
}

/** Paints the island at any moment of the year, pixel by pixel. */
export function createPicture(masks: readonly Uint8Array[]) {
  const { trees, houses } = settle();
  const light = new Float32Array(WIDE * HIGH);
  const shine = new Float32Array(WIDE * HIGH);
  const ground = Array.from({ length: WIDE }, (_, x) => groundAt(x));
  const hills = Array.from({ length: WIDE }, (_, x) => hillsAt(x));
  const image = new ImageData(WIDE, HIGH);
  const put = (x: number, y: number, much: number, glow = 0) => {
    const [i, j] = [Math.round(x), Math.round(y)];
    if (i < 0 || i >= WIDE || j < 0 || j >= RAIL) return;
    light[j * WIDE + i] = much;
    shine[j * WIDE + i] = glow;
  };
  const glow = (x: number, y: number, much: number) => {
    const [i, j] = [Math.round(x), Math.round(y)];
    if (i < 0 || i >= WIDE || j < 0 || j >= RAIL) return;
    const at = j * WIDE + i;
    shine[at] = Math.max(shine[at] ?? 0, much);
  };
  const block = (x: number, y: number, wide: number, high: number, much: number, shines = 0) => {
    for (let j = 0; j < high; j += 1)
      for (let i = 0; i < wide; i += 1) put(x + i, y + j, much, shines);
  };

  function paintSky(now: number, time: number, rush: number) {
    const night = through(course.night, now);
    const cloudy = through(course.cloud, now);
    const north = nearTo(now, 11, 1.2) + nearTo(now, 0, 0.5) * 0.08;
    const sunX = 208;
    const sunY = 60 - through(course.sun, now) * 40;
    const month = Math.round(now) % 12;
    const other = now > Math.round(now) ? (month + 1) % 12 : (month + 11) % 12;
    const between = clamp((Math.abs(now - Math.round(now)) - 0.3) / 0.4);
    const [here, next] = [masks[month], masks[other]];
    for (let y = 0; y < SEA + 2; y += 1) {
      const down = y / SEA;
      // A darker band above, for the words there.
      const band = clamp(1 - (y - 9) / 7);
      for (let x = 0; x < WIDE; x += 1) {
        const at = y * WIDE + x;
        const wide =
          noise(x * 0.02 - time * 0.03, y * 0.075) * 0.6 +
          noise(x * 0.055 - time * 0.055, y * 0.17 + 7) * 0.4;
        let much = 0.44 - night * 0.3 + down * (0.44 + night * 0.06);
        much += (wide - 0.5) * (0.2 + cloudy * 0.62) * (1 - night * 0.35);
        const far = Math.hypot(x - sunX, y - sunY);
        if (far < 10.5) much = 1.1;
        else much += Math.exp(-(far - 10) / 15) * 0.3;
        if (night > 0.3 && y < 84) {
          const star = hash(x * 1.3, y * 2.1);
          if (star > 0.9945)
            much = Math.max(
              much,
              0.5 + 0.5 * Math.sin(time * 1.6 + star * 9000) * night + night * 0.3,
            );
        }
        if (north > 0.02) {
          // Curtains of light that wander over the sky.
          const curtain = Math.sin(x * 0.045 + noise(x * 0.03, time * 0.2) * 5 + time * 0.3);
          const hangs =
            Math.exp(-(((y - 34 - curtain * 11) / 15) ** 2)) *
            (0.45 + 0.55 * noise(x * 0.24 + time * 0.7, 3));
          shine[at] = Math.max(shine[at] ?? 0, hangs * north * 0.74 * (1 - band));
        }
        much = much * (1 - band) + 0.1 * band;
        // Pulled quickly through the year, the letters smear.
        const smear = Math.round((hash(x >> 1, Math.floor(time * 30)) - 0.5) * rush * 26);
        const from = Math.max(0, Math.min(HIGH - 1, y + smear)) * WIDE + x;
        const mask = ditherAt(x, y) < between * 0.5 ? next : here;
        if (mask?.[from]) {
          much = 1.06;
          shine[at] = 0;
        }
        light[at] = much;
      }
    }
  }

  function paintSea(now: number, time: number) {
    const night = through(course.night, now);
    const windy = through(course.wind, now);
    const cold = nearTo(now, 0.5, 1.7);
    for (let x = 0; x < WIDE; x += 1) {
      const top = Math.round(hills[x] ?? SEA);
      const snowy = through(course.snow, now);
      for (let y = top; y < SEA; y += 1) {
        const deep = y - top;
        const cap = snowy > 0.05 && deep < 2 + snowy * 9 * noise(x * 0.3, 8);
        light[y * WIDE + x] = cap
          ? 0.9
          : 0.52 - night * 0.2 + deep * 0.008 + (noise(x * 0.12, y * 0.3) - 0.5) * 0.2;
        shine[y * WIDE + x] = (shine[y * WIDE + x] ?? 0) * 0.15;
      }
      for (let y = SEA; y < RAIL; y += 1) {
        const near = (y - SEA) / (RAIL - SEA);
        const swell = Math.sin(
          x * (0.34 - near * 0.2) +
            y * 1.9 +
            time * (1 + windy * 1.5) +
            noise(x * 0.08, y * 0.4) * 5,
        );
        let much =
          0.4 -
          night * 0.2 -
          near * 0.16 +
          (swell > 0.72 - windy * 0.3 ? 0.24 : 0) +
          (noise(x * 0.07 + time * 0.1, y * 0.5) - 0.5) * 0.14;
        // The sun, or the moon, in a thousand pieces.
        const path = Math.exp(-(((x - 208) / (5 + near * 15)) ** 2));
        if (path > 0.1 && hash(x, y + Math.floor(time * 5 + hash(y) * 7)) < path * 0.72)
          much += 0.52;
        if (cold > 0.1) {
          const floe = noise(x * 0.085 - time * 0.03, y * 0.33 + 20);
          if (floe > 0.76 - cold * 0.24)
            much =
              0.93 -
              (noise(x * 0.085 - time * 0.03, (y + 1) * 0.33 + 20) < 0.76 - cold * 0.24 ? 0.4 : 0);
        }
        light[y * WIDE + x] = much;
        shine[y * WIDE + x] = 0;
      }
    }
  }

  function paintTree(tree: Tree, now: number, time: number) {
    const { x, y, size, isPine, dice } = tree;
    const snowy = through(course.snow, now);
    const night = through(course.night, now);
    const sway = Math.sin(time * 1.3 + x * 0.3) * through(course.wind, now) * 0.9;
    const dim = night * 0.14;
    if (isPine) {
      const high = Math.round(size * 2.1);
      for (let j = 0; j < high; j += 1) {
        const step = j % 4;
        const wide = (j / high) * size * 0.72 + step * 0.42;
        for (let i = -Math.ceil(wide); i <= wide; i += 1) {
          if (Math.abs(i) > wide) continue;
          const isSnow =
            snowy > 0.1 && (step === 0 || i < -wide * 0.3) && hash(x + i, j + y) < snowy * 0.92;
          put(
            x + i + (sway * (high - j)) / high,
            y - high + j,
            isSnow ? 0.95 : 0.1 + (i < 0 ? 0.13 : 0) + step * 0.03,
          );
        }
      }
      // In December they wear lights.
      const party = nearTo(now, 11, 0.9);
      if (party > 0.1)
        for (let k = 0; k < 5; k += 1) {
          const j = 3 + Math.floor(hash(x, k) * (high - 4));
          const isOn = Math.sin(time * 3 + k * 2.1 + x) > -0.2;
          if (isOn && hash(k, x) < party)
            glow(x + (hash(k, x + 3) - 0.5) * (j / high) * size, y - high + j, 1);
        }
      return;
    }
    const leaves = clamp(through(course.leaves, now) * 1.25 - dice * 0.25);
    const bloom = through(course.bloom, now);
    const rust = clamp(through(course.rust, now) * 1.4 - dice * 0.4);
    block(x, y - size * 0.9, 1, size * 0.9, 0.12);
    const middle = y - size * 1.35;
    for (let j = -size; j <= size; j += 1)
      for (let i = -size * 1.1; i <= size * 1.1; i += 1) {
        const far =
          Math.hypot(i / 1.1, j) / size + (noise((x + i) * 0.55, (y + j) * 0.55) - 0.5) * 0.55;
        if (far > 0.94) continue;
        const own = hash(Math.round(x + i), Math.round(y + j) + 50);
        const px = x + i + (sway * (size - j)) / size / 2;
        if (own < leaves) {
          const lit = clamp(0.5 - i * 0.045 - j * 0.07);
          let much = 0.13 + lit * 0.44 - dim;
          if (own < bloom * 0.9) much = 0.72 + lit * 0.3;
          put(px, middle + j, much, own * 1.15 < rust * lit * 1.25 ? 0.85 : 0);
        } else if (
          far < 0.8 &&
          (Math.abs(i * 0.6 + j) < 0.6 || Math.abs(i * 0.7 - j) < 0.6 || Math.abs(i) < 0.5)
        ) {
          put(px, middle + j, snowy > 0.3 && own < 0.5 ? 0.92 : 0.15);
        }
      }
  }

  function paintLand(now: number, time: number) {
    const snowy = through(course.snow, now);
    const night = through(course.night, now);
    const dry = nearTo(now, 7.5, 2.5);
    for (let x = 60; x < WIDE; x += 1) {
      const top = Math.round(ground[x] ?? SEA);
      const slope = (ground[Math.min(WIDE - 1, x + 2)] ?? 0) - (ground[Math.max(0, x - 2)] ?? 0);
      for (let y = top; y < SEA + 1; y += 1) {
        const deep = y - top;
        const isRock = y > SEA - 4 || (Math.abs(slope) > 3.4 && noise(x * 0.3, y * 0.3) > 0.46);
        let much =
          (isRock ? 0.24 : 0.47 + dry * 0.1) -
          slope * 0.035 -
          night * 0.16 +
          (noise(x * 0.4, y * 0.5) - 0.5) * 0.2;
        if (!isRock && hash(x, y) > 0.9) much += 0.16;
        const cover = snowy * (isRock ? 0.5 : 1.15) - noise(x * 0.22, y * 0.22) * 0.34;
        if (cover > 0.32) much = 0.9 - night * 0.08 - Math.max(0, slope) * 0.05 - deep * 0.004;
        light[y * WIDE + x] = much;
        shine[y * WIDE + x] = 0;
      }
      if (top < SEA) {
        // Foam where the waves reach it.
        const foam = Math.sin(time * 1.5 + x * 0.21) * 1.1;
        put(x, SEA + 1 + foam * 0.5, 0.86);
      }
    }
  }

  function paintHouses(now: number, time: number) {
    const night = clamp(through(course.night, now) * 1.5);
    const snowy = through(course.snow, now);
    for (const [index, { x, y, wide, high }] of houses.entries()) {
      block(x, y - high, wide, high + 2, 0.82 - night * 0.3);
      block(x + wide - 2, y - high, 2, high + 2, 0.6 - night * 0.28);
      for (let j = 0; j < 4; j += 1)
        block(x - 1 + j, y - high - 1 - j, wide + 2 - j * 2, 1, snowy > 0.35 ? 0.96 : 0.2);
      block(x + wide - 3, y - high - 5, 1, 3, 0.16);
      const isHome = night > 0.25 || snowy > 0.5;
      for (const at of [2, wide - 4])
        block(
          x + at,
          y - high + 2,
          2,
          2,
          isHome ? 0.9 : 0.22,
          isHome && Math.sin(time * 0.4 + index * 2 + at) > -0.86 ? 1 : 0,
        );
      if (snowy > 0.3)
        for (let k = 0; k < 9; k += 1) {
          const part = (time * 0.16 + k / 9 + index * 0.3) % 1;
          const px = x + wide - 3 + part * 9 + Math.sin(part * 7 + index) * 1.5;
          if (hash(k, index) > part) put(px, y - high - 7 - part * 15, 0.72);
        }
    }
    // The lighthouse, and its light when it is needed.
    const foot = Math.round(ground[LIGHT.x] ?? SEA) + 2;
    for (let j = 0; j < LIGHT.high; j += 1) {
      const half = 2.2 + (j / LIGHT.high) * 1.9;
      const isDark = Math.floor(j / 6) % 2 === 1;
      for (let i = -Math.round(half); i <= Math.round(half); i += 1)
        put(
          LIGHT.x + i,
          foot - LIGHT.high + j,
          (isDark ? 0.27 : 0.97) - (i > 0 ? 0.2 : 0) - night * 0.12,
        );
    }
    const top = foot - LIGHT.high;
    block(LIGHT.x - 4, top, 9, 1, 0.1);
    block(LIGHT.x - 2, top - 5, 5, 5, 0.3, night > 0.2 ? 1 : 0);
    block(LIGHT.x - 3, top - 6, 7, 1, 0.1);
    block(LIGHT.x - 1, top - 8, 3, 2, 0.1);
    const needed = clamp(Math.max(through(course.night, now), nearTo(now, 10, 1.2)) * 1.3 - 0.2);
    if (needed < 0.03) return;
    const turn = time * 0.75;
    for (const side of [0, Math.PI]) {
      const way = Math.cos(turn + side);
      const to = Math.sin(turn + side);
      const long = Math.abs(way) * 190;
      const sign = Math.sign(way);
      for (let far = 4; far < long; far += 1) {
        const half = 1 + far * 0.085;
        for (let j = -half; j <= half; j += 1)
          glow(
            LIGHT.x + far * sign,
            top - 3 + j + to * far * 0.05,
            needed * 0.62 * (1 - far / long) ** 0.8 * (1 - Math.abs(j / half) * 0.6),
          );
      }
    }
  }

  function paintLife(now: number, time: number) {
    // The pier, with a boat that waits there all year.
    for (let x = 62; x < 84; x += 1) put(x, SEA + 1, 0.14);
    for (const x of [63, 69, 75, 81]) block(x, SEA + 2, 1, 4, 0.12);
    const sail = (x: number, y: number, size: number, much = 0.97) => {
      const bob = Math.sin(time * 1.4 + x * 0.1) * 0.8;
      for (let j = 0; j < size; j += 1)
        block(x + 1, y - size + j + bob, Math.ceil((j / size) * size * 0.6), 1, much);
      block(x, y - size + bob, 1, size + 1, 0.1);
      block(x - size * 0.4, y + 1 + bob, size * 1.1, 1, 0.1);
      block(x - size * 0.25, y + 2 + bob, size * 0.8, 1, 0.14);
    };
    sail(50, SEA + 7, 9, 0.8);
    const regatta = nearTo(now, 5, 1.3);
    for (let i = 0; i < 6; i += 1)
      if (hash(i, 7) < regatta * 1.2)
        sail(((hash(i, 8) * 300 + time * (4 + i)) % 290) - 25, SEA + 12 + i * 2.4, 8 + i * 1.7);

    const birds = nearTo(now, 4.5, 2.6);
    for (let i = 0; i < 9; i += 1) {
      if (hash(i, 11) > birds) continue;
      const x = ((hash(i, 12) * 270 + time * 11) % 280) - 20;
      const y = 34 + hash(i, 13) * 26 + Math.sin(time + i) * 3;
      const up = Math.sin(time * 9 + i * 2) > 0 ? -1 : 0;
      put(x, y, 0.06);
      put(x - 1, y + up, 0.06);
      put(x + 1, y + up, 0.06);
      put(x - 2, y + up, 0.06);
      put(x + 2, y + up, 0.06);
    }
    const balloons = nearTo(now, 8, 1);
    for (let i = 0; i < 4; i += 1) {
      if (balloons < 0.05) break;
      const x = 24 + i * 44 + Math.sin(time * 0.2 + i) * 5;
      const y =
        50 - i * 5 + ((i * 7) % 11) + Math.sin(time * 0.5 + i * 2) * 2.5 + (1 - balloons) * 74;
      const size = 6 + (i % 2) * 2;
      for (let j = -size; j <= size; j += 1)
        for (let k = -size; k <= size; k += 1) {
          if (
            Math.hypot(k, j < 0 ? j : j * 0.84) > size ||
            (j > size * 0.6 && Math.abs(k) > size * 0.4)
          )
            continue;
          const isStripe =
            Math.abs(Math.round((k / Math.sqrt(Math.max(1, size * size - j * j))) * 2.4)) % 2 === 1;
          put(x + k, y + j, isStripe ? 0.96 : 0.35 - k * 0.02, isStripe ? 0 : 0.95);
        }
      block(x - 1, y + size + 2, 3, 2, 0.1);
    }
    const party = nearTo(now, 6, 0.9);
    if (party > 0.05)
      for (let i = 0; i < 5; i += 1) {
        const clock = time * 0.42 + i * 0.37;
        const life = clock % 1;
        const born = Math.floor(clock);
        if (hash(born, i) > party) continue;
        const [x, y] = [22 + hash(born, i + 9) * 150, 26 + hash(born, i + 19) * 30];
        if (life < 0.3) {
          for (let k = 0; k < 5; k += 1)
            glow(x + Math.sin(life * 20) * 0.6, SEA - ((SEA - y) * life) / 0.3 + k, 1 - k * 0.2);
          continue;
        }
        const grown = 1 - (1 - (life - 0.3) / 0.7) ** 3;
        const rays = 22;
        for (let k = 0; k < rays * 2; k += 1) {
          const way = (k / rays) * Math.PI * 2;
          const far = grown * (k < rays ? 21 : 12) * (0.9 + hash(k, born) * 0.2);
          for (let tail = 0; tail < 4; tail += 1) {
            const back = Math.max(0, far - tail * 1.3);
            const much = (1 - life) * 1.7 - tail * 0.2;
            glow(x + Math.cos(way) * back, y + Math.sin(way) * back + grown * grown * 6, much);
          }
        }
      }
    const falls = nearTo(now, 7, 1);
    for (let i = 0; i < 3; i += 1) {
      const clock = time * 0.33 + i * 0.41;
      const life = (clock % 1) * 3.2;
      if (life > 1 || hash(Math.floor(clock), i) > falls) continue;
      const [x, y] = [
        hash(Math.floor(clock), i + 4) * 170,
        16 + hash(Math.floor(clock), i + 7) * 20,
      ];
      for (let k = 0; k < 20; k += 1)
        glow(x + life * 62 - k, y + (life * 62 - k) * 0.42, (1 - k / 20) * (1 - life) * 1.5);
    }
  }

  function paintWeather(now: number, time: number) {
    const windy = through(course.wind, now);
    const fall = (
      count: number,
      much: number,
      each: (x: number, y: number, i: number) => void,
      fast: number,
      slant: number,
    ) => {
      for (let i = 0; i < count * much; i += 1) {
        const pace = fast * (0.7 + hash(i, 31) * 0.6);
        const y = (hash(i, 32) * RAIL + time * pace) % RAIL;
        const x =
          (((hash(i, 33) * (WIDE + 60) + y * slant + Math.sin(time * 1.2 + i) * 3) % (WIDE + 20)) +
            WIDE +
            20) %
          (WIDE + 20);
        // Not in front of the words.
        if (y > 15) each(x - 10, y, i);
      }
    };
    fall(
      190,
      clamp(nearTo(now, 0, 1.4) + nearTo(now, 1, 1.1) * 0.5 + nearTo(now, 11, 0.9) * 0.35),
      (x, y, i) => {
        put(x, y, 1);
        if (i % 5 === 0) put(x + 1, y, 1);
      },
      13,
      -0.3 - windy * 0.5,
    );
    fall(
      120,
      nearTo(now, 3, 0.9),
      (x, y, i) => {
        put(x, y, 0.95, i % 3 === 0 ? 1 : 0);
        if (Math.sin(time * 5 + i) > 0) put(x + 1, y, 0.86);
      },
      9,
      -1.1,
    );
    fall(
      85,
      nearTo(now, 9, 1),
      (x, y, i) => {
        put(x, y, 0.4, 0.95);
        put(x + (Math.sin(time * 6 + i) > 0 ? 1 : 0), y + 1, 0.3, 0.7);
      },
      15,
      -1.2,
    );
    fall(
      210,
      clamp(nearTo(now, 10, 0.9) * 0.9 + nearTo(now, 2, 0.9)),
      (x, y) => {
        for (let k = 0; k < 4; k += 1) put(x - k * 0.5, y + k, 0.68);
      },
      130,
      -0.5,
    );
    const fog = nearTo(now, 10, 1.1);
    if (fog > 0.05)
      for (let y = 56; y < RAIL; y += 1)
        for (let x = 0; x < WIDE; x += 1) {
          const thick =
            clamp(noise(x * 0.022 - time * 0.09, y * 0.1) * 1.5 - 0.42) *
            fog *
            Math.exp(-(((y - 92) / 22) ** 2));
          const at = y * WIDE + x;
          light[at] = (light[at] ?? 0) * (1 - thick) + 0.74 * thick;
          if (thick > 0.3) shine[at] = (shine[at] ?? 0) * 0.5;
        }
  }

  function paintRail(now: number, time: number, hold: number) {
    for (let x = 0; x < WIDE; x += 1) {
      const edge =
        RAIL + Math.round(Math.sin(x * 0.17 + time * 0.8) * 0.9 + noise(x * 0.11, 30) * 2);
      for (let y = RAIL - 1; y < HIGH; y += 1) {
        const at = y * WIDE + x;
        if (y < edge) continue;
        light[at] = y === edge ? 0.34 : 0.05 + (hash(x, y) > 0.985 ? 0.15 : 0);
        shine[at] = 0;
      }
    }
    const row = 139;
    const handle = signAt(Math.min(11, now));
    const size = 8.2 + hold * 1.3;
    for (let month = 0; month < 12; month += 1) {
      const middle = Math.round(signAt(month));
      const sign = signs[month] ?? '';
      const isPast = month <= now + 0.5;
      for (let i = 0; i < 81; i += 1) {
        if (sign[i] !== '#') continue;
        const at = (row - 4 + Math.floor(i / 9)) * WIDE + middle - 4 + (i % 9);
        light[at] = isPast ? 0.6 : 0.3;
      }
    }
    const month = Math.round(now) % 12;
    const sign = signs[month] ?? '';
    for (let y = -10; y <= 10; y += 1)
      for (let x = -10; x <= 10; x += 1) {
        const at = (row + y) * WIDE + Math.round(handle) + x;
        const far = Math.hypot(x, y);
        if (row + y >= HIGH) continue;
        if (far < size + 1.4 && far >= size) light[at] = 0.02;
        if (far >= size) continue;
        const i = (y + 4) * 9 + x + 4;
        const isSign = Math.abs(x) < 5 && Math.abs(y) < 5 && sign[i] === '#';
        light[at] = isSign ? 0.06 : 1.05;
      }
  }

  return {
    image,
    /** `now` is a moment of the year, from 0 to 11. `rush` says how fast it is pulled, `hold` whether. */
    paint(now: number, time: number, rush: number, hold: number) {
      shine.fill(0);
      paintSky(now, time, rush);
      paintSea(now, time);
      paintLand(now, time);
      for (const tree of trees) if (tree.y < SEA - 8) paintTree(tree, now, time);
      paintHouses(now, time);
      for (const tree of trees) if (tree.y >= SEA - 8) paintTree(tree, now, time);
      paintLife(now, time);
      paintWeather(now, time);
      paintRail(now, time, hold);

      const month = Math.floor(now);
      const part = now - month;
      const [a, b] = [colors[month % 12] ?? [], colors[(month + 1) % 12] ?? []];
      const soft = part * part * (3 - 2 * part);
      const stops = Array.from({ length: 5 }, (_, i) =>
        [0, 1, 2].map((c) => (a[i]?.[c] ?? 0) + ((b[i]?.[c] ?? 0) - (a[i]?.[c] ?? 0)) * soft),
      );
      const shades = Array.from({ length: SHADES }, (_, i) => {
        const at = (i / (SHADES - 1)) * 3;
        const low = Math.min(2, Math.floor(at));
        return [0, 1, 2].map(
          (c) =>
            (stops[low]?.[c] ?? 0) +
            ((stops[low + 1]?.[c] ?? 0) - (stops[low]?.[c] ?? 0)) * (at - low),
        );
      });
      const { data } = image;
      for (let y = 0; y < HIGH; y += 1)
        for (let x = 0; x < WIDE; x += 1) {
          const at = y * WIDE + x;
          const dice = ditherAt(x, y);
          const isBright = (shine[at] ?? 0) > dice * 0.98;
          const shade = Math.max(
            0,
            Math.min(SHADES - 1, Math.floor(clamp(light[at] ?? 0) * (SHADES - 1) + dice)),
          );
          const color = isBright ? stops[4] : shades[shade];
          data[at * 4] = color?.[0] ?? 0;
          data[at * 4 + 1] = color?.[1] ?? 0;
          data[at * 4 + 2] = color?.[2] ?? 0;
          data[at * 4 + 3] = 255;
        }
      return image;
    },
  };
}
