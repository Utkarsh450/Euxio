import type { LivingIcon } from './living-nav.types';

/** What an icon does when it wakes up. `life` is the seconds since then, `full` how much ink it holds. */
export interface Pose {
  pen: CanvasRenderingContext2D;
  life: number;
  full: number;
  color: string;
}
interface Drawn {
  /** What the ink fills. It is closed. */
  body: string;
  /** More lines, that hold no ink. */
  lines?: string;
  /** Moves the whole icon. */
  move?: (pose: Pose) => void;
  /** What is drawn over it, in the same 24 by 24 units. */
  over?: (pose: Pose) => void;
}

const TAU = Math.PI * 2;
/** Swings that die away. */
const ring = (life: number, fast: number, fades: number) =>
  life < 6 ? Math.sin(life * fast) * Math.exp(-life * fades) : 0;
/** Grows from 0 to 1 within `long` seconds, from `start` on. */
const grow = (life: number, start: number, long: number) => {
  const part = Math.max(0, Math.min(1, (life - start) / long));
  return part * part * (3 - 2 * part);
};
const around = (
  pen: CanvasRenderingContext2D,
  x: number,
  y: number,
  turn: number,
  wide = 1,
  tall = wide,
) => {
  pen.translate(x, y);
  pen.rotate(turn);
  pen.scale(wide, tall);
  pen.translate(-x, -y);
};

export const icons: Readonly<Record<LivingIcon, Drawn>> = {
  home: {
    body: 'M3.6 11.1 10.5 4.7a2.2 2.2 0 0 1 3 0l6.9 6.4a1.9 1.9 0 0 1 .6 1.4V18.6a2.4 2.4 0 0 1-2.4 2.4H5.4A2.4 2.4 0 0 1 3 18.6V12.500a1.9 1.9 0 0 1 .6-1.4Z',
    move: ({ pen, life }) => {
      // It jumps, and lands on its foundation.
      const hop = life < 0.5 ? Math.sin((life / 0.5) * Math.PI) * 2.6 : 0;
      pen.translate(0, -hop);
      const land = ring(Math.max(0, life - 0.5), 22, 7) * 0.13;
      around(pen, 12, 21, 0, 1 - land, 1 + land);
    },
    over: ({ pen, life, full }) => {
      // Someone is in: the light goes on, flickers, and the chimney smokes.
      const isOn = full > 0.5 && (life > 0.62 || (life > 0.44 && life < 0.5));
      pen.fillStyle = isOn ? '#ffe9a8' : 'transparent';
      if (isOn) {
        pen.shadowColor = '#ffd873';
        pen.shadowBlur = 16;
      }
      pen.beginPath();
      pen.roundRect(9.2, 12.8, 5.6, 8.2, [2.8, 2.8, 0, 0]);
      pen.fill();
      pen.shadowBlur = 0;
      if (full <= 0.5) pen.stroke();
      if (life > 3.4) return;
      pen.fillStyle = pen.strokeStyle;
      for (let i = 0; i < 4; i += 1) {
        const part = (life - 0.55 - i * 0.32) / 1.3;
        if (part <= 0 || part >= 1) continue;
        pen.globalAlpha = (1 - part) * 0.4;
        pen.beginPath();
        pen.arc(17.6 + Math.sin(part * 5 + i) * 1.3, 5.6 - part * 9, 0.7 + part * 1.9, 0, TAU);
        pen.fill();
      }
      pen.globalAlpha = 1;
    },
  },
  search: {
    body: 'M10.800 3.300a7.500 7.500 0 1 1 0 15 7.500 7.500 0 0 1 0-15Z',
    lines: 'M16.300 16.300 20.700 20.700',
    move: ({ pen, life }) => {
      // It looks left, right, and closer.
      const look = ring(life, 7.2, 1.5);
      pen.translate(look * 3.1, Math.abs(look) * -1.1);
      around(pen, 12, 12, look * 0.34, 1 + grow(life, 0, 0.2) * (1 - grow(life, 0.5, 0.6)) * 0.14);
    },
    over: ({ pen, life, full }) => {
      // An eye opens behind the glass, and looks where the lens goes.
      const open = grow(life, 0.3, 0.22) * full * (life % 3.7 > 3.58 ? 0.1 : 1);
      if (open < 0.02) return;
      pen.save();
      around(pen, 10.8, 10.8, 0, 1, open);
      pen.fillStyle = '#ffffff';
      pen.beginPath();
      pen.ellipse(10.8, 10.8, 4.5, 3.3, 0, 0, TAU);
      pen.fill();
      const look = Math.sin(life * 1.9) * 1.5;
      pen.fillStyle = '#14161c';
      pen.beginPath();
      pen.arc(10.8 + look, 10.8, 1.9, 0, TAU);
      pen.fill();
      pen.fillStyle = '#ffffff';
      pen.beginPath();
      pen.arc(10.2 + look, 10.1, 0.6, 0, TAU);
      pen.fill();
      pen.restore();
    },
  },
  heart: {
    body: 'M12 20.600C9.500 18.500 3 14.400 3 9.100A4.800 4.800 0 0 1 7.800 4.200C9.500 4.200 11.100 5.100 12 6.600 12.900 5.100 14.500 4.200 16.200 4.200A4.800 4.800 0 0 1 21 9.100C21 14.400 14.500 18.500 12 20.600Z',
    move: ({ pen, life, full }) => {
      // Two beats, a rest, and two more: fast at first, then calm.
      const pace = life < 2.4 ? 0.62 : 1.5;
      const now = (life % pace) / 0.62;
      const beat =
        Math.exp(-(((now - 0.14) / 0.07) ** 2)) + Math.exp(-(((now - 0.38) / 0.08) ** 2)) * 0.6;
      around(pen, 12, 12.5, 0, 1 + beat * 0.19 * full);
    },
    over: ({ pen, life, color }) => {
      if (life > 2.2) return;
      const small = new Path2D(icons.heart.body);
      for (let i = 0; i < 7; i += 1) {
        const part = (life - 0.18 - (i % 3) * 0.09) / (0.9 + (i % 4) * 0.2);
        if (part <= 0 || part >= 1) continue;
        const way = -Math.PI / 2 + (i - 3) * 0.34;
        const far = 9 + part * (11 + (i % 3) * 5);
        pen.save();
        pen.globalAlpha = 1 - part * part;
        pen.translate(
          12 + Math.cos(way) * far + Math.sin(part * 7 + i) * 1.4,
          11 + Math.sin(way) * far,
        );
        pen.rotate(Math.sin(part * 6 + i * 2) * 0.5);
        const size = (0.13 + (i % 3) * 0.07) * Math.min(1, part * 6);
        pen.scale(size, size);
        pen.translate(-12, -12);
        pen.fillStyle = color;
        // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- A pen, not a list.
        pen.fill(small);
        pen.restore();
      }
    },
  },
  bell: {
    body: 'M12 3.300A6.300 6.300 0 0 0 5.700 9.600V13.300L4.200 15.900A1.200 1.200 0 0 0 5.200 17.700H18.800A1.200 1.200 0 0 0 19.800 15.900L18.300 13.300V9.600A6.300 6.300 0 0 0 12 3.300Z',
    move: ({ pen, life }) => around(pen, 12, 2.6, ring(life, 15, 1.5) * 0.52),
    over: ({ pen, life, full, color }) => {
      // The clapper comes a moment later than the bell.
      const swing = ring(Math.max(0, life - 0.07), 15, 1.5) * 3.4;
      pen.beginPath();
      pen.arc(12 - swing, 19.3, 1.75, 0, TAU);
      pen.fillStyle = full > 0.5 ? color : pen.strokeStyle;
      pen.fill();
      if (life > 1.9) return;
      pen.strokeStyle = color;
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i += 1) {
          const part = (life * 1.7 + i * 0.33) % 1;
          pen.globalAlpha = (1 - part) * Math.max(0, 1 - life / 1.9);
          pen.beginPath();
          const far = 10 + part * 7;
          pen.arc(12, 10, far, side > 0 ? -0.55 : Math.PI - 0.15, side > 0 ? 0.15 : Math.PI + 0.55);
          pen.stroke();
        }
      pen.globalAlpha = 1;
    },
  },
  person: {
    body: 'M12 13.600C16.700 13.600 20 16.100 20 19.200A1.800 1.800 0 0 1 18.200 21H5.800A1.800 1.800 0 0 1 4 19.200C4 16.100 7.300 13.600 12 13.600Z',
    over: ({ pen, life, full, color }) => {
      // Somebody looks up, nods, and waves.
      const nod = ring(Math.max(0, life - 0.15), 11, 2.4);
      const isBlink = life % 3.1 > 2.98;
      pen.save();
      pen.translate(nod * 0.5, -Math.abs(nod) * 1.7);
      around(pen, 12, 11, nod * 0.22);
      pen.beginPath();
      pen.arc(12, 7.1, 4.1, 0, TAU);
      if (full > 0.02) {
        pen.save();
        pen.globalAlpha = Math.min(1, full * 1.5);
        pen.fillStyle = color;
        pen.fill();
        pen.restore();
      }
      pen.stroke();
      if (full > 0.5 && life > 0.3) {
        pen.fillStyle = '#ffffff';
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.ellipse(12 + side * 1.5, 6.8, 0.62, isBlink ? 0.1 : 0.85, 0, 0, TAU);
          pen.fill();
        }
        pen.strokeStyle = '#ffffff';
        pen.lineWidth *= 0.55;
        pen.beginPath();
        pen.arc(12, 7.7, 1.35, 0.35, Math.PI - 0.35);
        pen.stroke();
      }
      pen.restore();
      const up = grow(life, 0.35, 0.25) * (1 - grow(life, 2, 0.4));
      if (up < 0.02) return;
      pen.save();
      pen.strokeStyle = color;
      pen.globalAlpha = up;
      around(pen, 19.5, 17, Math.sin(life * 13) * 0.3);
      pen.beginPath();
      pen.moveTo(19.2, 18);
      pen.quadraticCurveTo(21.4, 15.5, 21, 18 - up * 7);
      pen.lineWidth *= 1.35;
      pen.stroke();
      pen.restore();
    },
  },
};
