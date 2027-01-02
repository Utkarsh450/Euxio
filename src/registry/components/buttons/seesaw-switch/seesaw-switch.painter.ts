import type { Rgb } from '@/registry/core/canvas';
import type { Letters } from './seesaw-switch.letters';
import { flownAt, type Flyer } from './seesaw-switch.signs';
import { BOARD, cameraOf, lightAt, outlineOf, type Camera, type Spot } from './seesaw-switch.space';

export interface SeesawView {
  /** 1 when the right end is up, -1 when the left one is. */
  tip: number;
  /** From 0, all letters on the right, to 1, all on the left. */
  flight: number;
  /** How dark the board is, from 0 to 1. */
  night: number;
  turn: number;
  lean: number;
  time: number;
  /** In the pixels of the drawing. */
  pointer: Spot & { much: number };
  flyers: readonly Flyer[];
  /** The letters of the picture, in the ink of each side, and as their glow. */
  letters: readonly [off: Letters, on: Letters, glow: Letters];
  words: readonly [string, string];
  lights: readonly [Rgb, Rgb];
}
const outline = outlineOf();
/** What the light is made of, from weak to strong: lines around the middle of a cell. */
const RAYS: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[-0.6, 0, 0.6, 0]],
  [[-0.9, 0, 0.9, 0]],
  [[-3, 0, 3, 0]],
  [
    [-3, -1.5, 3, -1.5],
    [-3, 1.5, 3, 1.5],
  ],
  [
    [-3, 0, 3, 0],
    [0, -3, 0, 3],
  ],
  [
    [-3, 0, 3, 0],
    [-1.7, -2.8, 1.7, 2.8],
    [-1.7, 2.8, 1.7, -2.8],
  ],
  [
    [-3.2, -1.4, 3.2, -1.4],
    [-3.2, 1.4, 3.2, 1.4],
    [-1.4, -3.2, -1.4, 3.2],
    [1.4, -3.2, 1.4, 3.2],
  ],
];
/** Lines that are equally bright are drawn at once. */
const SHADES = 10;
export const WILD = '?/&%$=+<>*#@';
/** One letter of the picture, and where its middle is on the board. */
const CELL = { wide: 7.3, high: 8.7, middle: 78 };
const DOT = 10.4;

const mix = (a: Rgb, b: Rgb, part: number): Rgb => [
  a[0] + (b[0] - a[0]) * part,
  a[1] + (b[1] - a[1]) * part,
  a[2] + (b[2] - a[2]) * part,
];
const css = (color: Rgb, alpha = 1) =>
  `rgb(${color.map((part) => Math.round(Math.max(0, Math.min(1, part)) * 255)).join(' ')} / ${alpha})`;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const top: readonly [Rgb, Rgb] = [
  [0.955, 0.948, 0.93],
  [0.15, 0.153, 0.19],
];
const side: readonly [Rgb, Rgb] = [
  [0.8, 0.785, 0.755],
  [0.085, 0.087, 0.115],
];
const white: Rgb = [1, 1, 1];

/** Draws the whole switch on one canvas. The middle of the canvas is the middle of the board. */
export function paintSeesaw(pen: CanvasRenderingContext2D, view: SeesawView) {
  const camera = cameraOf(view.tip, view.turn, view.lean);
  const base = pen.getTransform();
  /** Lays what is drawn next flat on a plane, as far as one can without real perspective. */
  const lay = (at: Spot, right: Spot, down: Spot) => {
    pen.setTransform(base);
    pen.transform(right.x - at.x, right.y - at.y, down.x - at.x, down.y - at.y, at.x, at.y);
  };
  const layGround = (x: number, y: number) =>
    lay(camera.see(x, y, 0), camera.see(x + 1, y, 0), camera.see(x, y + 1, 0));
  const layBoard = (x: number, y: number, up: number) =>
    lay(camera.onBoard(x, y, up), camera.onBoard(x + 1, y, up), camera.onBoard(x, y + 1, up));
  const flat = () => pen.setTransform(base);
  const trace = (spots: readonly Spot[]) => {
    pen.beginPath();
    for (const [i, { x, y }] of spots.entries())
      if (i === 0) pen.moveTo(x, y);
      else pen.lineTo(x, y);
  };
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';

  paintGround(pen, view, camera, layGround);

  flat();
  paintShadow(pen, view, camera);
  paintSides(pen, view, camera, trace);
  paintEdge(pen, view, camera, trace, 0);
  paintTop(pen, view, camera, trace);
  paintEdge(pen, view, camera, trace, BOARD.thick);
  paintWords(pen, view, layBoard);
  paintFlyers(pen, view, camera, layBoard);
  flat();
}

function paintGround(
  pen: CanvasRenderingContext2D,
  { tip, lights, time }: SeesawView,
  camera: Camera,
  lay: (x: number, y: number) => void,
) {
  const base = pen.getTransform();
  for (const end of [-1, 1]) {
    const open = clamp(tip * end);
    if (open < 0.02) continue;
    const light = lights[end > 0 ? 0 : 1];
    lay(end * BOARD.long * 0.43, 0);
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, 235);
    for (const [far, much] of [
      [0, 0.95],
      [0.16, 0.66],
      [0.34, 0.32],
      [0.55, 0.12],
      [0.78, 0.03],
      [1, 0],
    ] as const)
      glow.addColorStop(far, css(light, much * open));
    pen.fillStyle = glow;
    pen.fillRect(-240, -240, 480, 480);
    pen.setTransform(base);
    const shades = Array.from({ length: SHADES }, () => new Path2D());
    for (let y = -182; y <= 182; y += 13)
      for (let out = 84; out <= 420; out += 13) {
        const much = lightAt(out, y, open);
        if (much < 0.035) continue;
        // It streams outward, as dust does in a beam.
        const wave = 0.8 + 0.3 * Math.sin(out * 0.045 - time * 2.9 + Math.sin(y * 0.06) * 2.1);
        const now = Math.min(0.999, much * wave);
        const path = shades[Math.floor(Math.min(0.999, 0.22 + now * 1.2) * SHADES)];
        for (const [fromX, fromY, toX, toY] of RAYS[Math.floor(now * RAYS.length)] ?? []) {
          const from = camera.see(end * out + fromX, y + fromY, 0);
          const to = camera.see(end * out + toX, y + toY, 0);
          path?.moveTo(from.x, from.y);
          path?.lineTo(to.x, to.y);
        }
      }
    pen.lineWidth = 1.35;
    pen.lineCap = 'round';
    for (const [i, path] of shades.entries()) {
      pen.strokeStyle = css(light, (i + 1) / SHADES);
      pen.stroke(path);
    }
  }
}

function paintShadow(pen: CanvasRenderingContext2D, { night }: SeesawView, camera: Camera) {
  pen.save();
  // Only the shadow of something far outside of the picture is seen.
  const far = 4000;
  const scale = pen.getTransform().a;
  pen.shadowColor = `rgb(0 0 0 / ${0.3 + night * 0.35})`;
  pen.shadowBlur = 24 * scale;
  pen.shadowOffsetX = far * scale;
  pen.beginPath();
  for (const [i, { x, y }] of outline.entries()) {
    const spot = camera.see(x * 0.95, y * 0.95 + 8, 0);
    if (i === 0) pen.moveTo(spot.x - far, spot.y);
    else pen.lineTo(spot.x - far, spot.y);
  }
  pen.fillStyle = '#000';
  pen.fill();
  pen.restore();
}

function paintSides(
  pen: CanvasRenderingContext2D,
  { tip, night, lights }: SeesawView,
  camera: Camera,
  trace: (spots: readonly Spot[]) => void,
) {
  const base = mix(side[0], side[1], night);
  for (const [i, from] of outline.entries()) {
    const to = outline[(i + 1) % outline.length];
    if (!to) continue;
    const [a, b, c, d] = [
      camera.onBoard(from.x, from.y, BOARD.thick),
      camera.onBoard(to.x, to.y, BOARD.thick),
      camera.onBoard(to.x, to.y, 0),
      camera.onBoard(from.x, from.y, 0),
    ];
    // Turned away from the eye.
    if ((b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) >= 0) continue;
    const way = Math.atan2(to.x - from.x, from.y - to.y);
    const shade = 1 + Math.cos(way - 2.2) * 0.13;
    const end = from.x > 0 ? 1 : -1;
    const lit = clamp(tip * end) * clamp((Math.abs(from.x) - 62) / 70);
    const color = mix(
      [base[0] * shade, base[1] * shade, base[2] * shade],
      lights[end > 0 ? 0 : 1],
      lit * 0.72,
    );
    trace([a, b, c, d]);
    pen.closePath();
    pen.fillStyle = css(color);
    pen.fill();
    // Closes the hairlines between two pieces.
    pen.strokeStyle = pen.fillStyle;
    pen.lineWidth = 0.7;
    pen.stroke();
  }
}

function paintTop(
  pen: CanvasRenderingContext2D,
  { tip, night, lights }: SeesawView,
  camera: Camera,
  trace: (spots: readonly Spot[]) => void,
) {
  const spots = outline.map(({ x, y }) => camera.onBoard(x, y, BOARD.thick));
  const [left, right] = [
    camera.onBoard(-BOARD.long / 2, 0, BOARD.thick),
    camera.onBoard(BOARD.long / 2, 0, BOARD.thick),
  ];
  const base = mix(top[0], top[1], night);
  const along = pen.createLinearGradient(left.x, left.y, right.x, right.y);
  const much = 0.3 + night * 0.12;
  along.addColorStop(0, css(mix(base, lights[1], clamp(-tip) * much)));
  along.addColorStop(0.5, css(base));
  along.addColorStop(1, css(mix(base, lights[0], clamp(tip) * much)));
  trace(spots);
  pen.closePath();
  pen.fillStyle = along;
  pen.fill();

  // Fine holes all over it.
  const ink = mix([0.3, 0.27, 0.22], [0.72, 0.74, 0.9], night);
  pen.fillStyle = css(ink, 0.24);
  pen.beginPath();
  for (let row = 0, y = -BOARD.wide / 2 + 8; y < BOARD.wide / 2 - 5; row += 1, y += DOT / 1.35)
    for (let x = -BOARD.long / 2 + 8 + (row % 2) * (DOT / 2); x < BOARD.long / 2 - 5; x += DOT) {
      const [outX, outY] = [
        Math.abs(x) - (BOARD.long / 2 - BOARD.round),
        Math.abs(y) - (BOARD.wide / 2 - BOARD.round),
      ];
      if (outX > 0 && outY > 0 && Math.hypot(outX, outY) > BOARD.round - 7) continue;
      const spot = camera.onBoard(x, y, BOARD.thick);
      pen.moveTo(spot.x + 0.95, spot.y);
      pen.ellipse(spot.x, spot.y, 0.95, 0.72, 0, 0, 7);
    }
  pen.fill();

  // The hinge: a cut, and the light on its edge.
  for (const [x, color] of [
    [-0.7, css([0, 0, 0], 0.2 + night * 0.4)],
    [0.9, css(white, 0.85 - night * 0.42)],
  ] as const) {
    const [a, b] = [
      camera.onBoard(x, -BOARD.wide / 2, BOARD.thick),
      camera.onBoard(x, BOARD.wide / 2, BOARD.thick),
    ];
    trace([a, b]);
    pen.strokeStyle = color;
    pen.lineWidth = 1.5;
    pen.stroke();
  }

  trace(spots);
  pen.closePath();
  pen.strokeStyle = css(white, 0.9 - night * 0.68);
  pen.lineWidth = 1.5;
  pen.stroke();
}

/** The edge of the raised end glows: the lower one first, because the board covers a part of it. */
function paintEdge(
  pen: CanvasRenderingContext2D,
  { tip, lights }: SeesawView,
  camera: Camera,
  trace: (spots: readonly Spot[]) => void,
  up: number,
) {
  for (const end of [-1, 1]) {
    const open = clamp(tip * end);
    if (open < 0.02) continue;
    const light = lights[end > 0 ? 0 : 1];
    const [a, b] = [
      camera.onBoard(end * (up > 0 ? 38 : 66), 0, up),
      camera.onBoard((end * BOARD.long) / 2, 0, up),
    ];
    const glow = pen.createLinearGradient(a.x, a.y, b.x, b.y);
    glow.addColorStop(0, css(light, 0));
    glow.addColorStop(0.55, css(mix(light, white, 0.6), open * 0.85));
    glow.addColorStop(1, css(mix(light, white, 0.82), open));
    const ring = outline.map((spot, i) => ({ ...spot, i })).filter(({ x }) => x * end > 40);
    // The list begins in the middle of the right end, so there it comes in two parts.
    const gap = ring.findIndex(({ i }, at) => at > 0 && i !== (ring[at - 1]?.i ?? 0) + 1);
    const whole = gap < 0 ? ring : [...ring.slice(gap), ...ring.slice(0, gap)];
    pen.save();
    pen.shadowColor = css(light, open);
    pen.shadowBlur = 15 * pen.getTransform().a;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    trace(whole.map(({ x, y }) => camera.onBoard(x, y, up)));
    pen.strokeStyle = glow;
    pen.lineWidth = up > 0 ? 2.6 : 2.2;
    pen.stroke();
    if (up > 0) pen.stroke();
    pen.restore();
  }
}

function paintWords(
  pen: CanvasRenderingContext2D,
  { tip, night, words }: SeesawView,
  lay: (x: number, y: number, up: number) => void,
) {
  pen.font = '700 14px ui-sans-serif, system-ui, sans-serif';
  for (const [i, word] of words.entries()) {
    // It stands on the end that lies down.
    const end = i === 0 ? -1 : 1;
    const seen = clamp(-tip * end * 1.5 - 0.35);
    if (seen === 0) continue;
    pen.fillStyle = css(mix([0.38, 0.35, 0.31], [0.74, 0.76, 0.88], night), seen * 0.85);
    for (const [at, letter] of Array.from(word).entries()) {
      lay(end * CELL.middle + (at - (word.length - 1) / 2) * 15, 0, BOARD.thick);
      pen.fillText(letter, 0, 0);
    }
  }
}

function paintFlyers(
  pen: CanvasRenderingContext2D,
  { flyers, flight, night, pointer, time, letters }: SeesawView,
  camera: Camera,
  lay: (x: number, y: number, up: number) => void,
) {
  const [day, dark, glow] = letters;
  for (const [i, { off, on, waits }] of flyers.entries()) {
    const part = flownAt(flight, waits);
    const [from, to] = [off ?? on, on ?? off];
    if (!from || !to) continue;
    const startX = CELL.middle + from.x * CELL.wide;
    const endX = -CELL.middle + to.x * CELL.wide;
    const x = startX + (endX - startX) * part;
    const y = (from.y + (to.y - from.y) * part) * CELL.high;
    const arc = Math.sin(part * Math.PI);
    const rest = camera.onBoard(x, y, BOARD.thick);
    const close =
      Math.exp(-((rest.x - pointer.x) ** 2 + (rest.y - pointer.y) ** 2) / 620) * pointer.much;
    const up = BOARD.thick + 0.5 + arc * (54 + ((i * 37) % 29)) + close * 21;
    // In the air, and when it is touched, a letter forgets who it is.
    const isWild = arc > 0.12 || close > 0.28;
    const wild = WILD[Math.floor(time * 17 + i * 7.3) % WILD.length] ?? '*';
    const letter = isWild ? wild : part < 0.5 ? from.letter : to.letter;
    const seen = (off ? 1 - part : 0) + (on ? part : 0);
    if (seen < 0.03) continue;
    lay(x, y, up);
    const shade = Math.max(night, part);
    if (part > 0.02) {
      pen.globalAlpha = 0.34 * part * seen;
      pen.translate(0.9, 0.9);
      glow.put(pen, letter);
      pen.translate(-1.8, -1.4);
      glow.put(pen, letter);
      pen.translate(0.9, 0.5);
    }
    if (shade < 0.99) {
      pen.globalAlpha = seen * (1 - shade);
      day.put(pen, letter);
    }
    if (shade > 0.01) {
      pen.globalAlpha = seen * shade;
      dark.put(pen, letter);
    }
  }
  pen.globalAlpha = 1;
}

/** The colors of the letters: dark on a light board, and lit on a dark one. */
export const inksOf = ([off, on]: readonly [Rgb, Rgb]): readonly [Rgb, Rgb, Rgb] => [
  mix([0.17, 0.12, 0.05], off, 0.1),
  mix(on, white, 0.86),
  on,
];
