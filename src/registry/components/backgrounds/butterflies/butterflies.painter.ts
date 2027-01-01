import type { Butterfly } from './butterflies.motion';

export interface Wings {
  base: string;
  tip: string;
  edge: string;
}

/** The right half, seen from above, with the head up. About 20 wide. */
const upper = 'M1 -4 C5 -15 15 -20 20 -16 C23 -12 19 -2 12 1 C7 3 3 1 1 0 Z';
const lower = 'M1 0 C6 0 14 2 15 7 C16 13 11 18 7 15 C4 12 2 6 1 3 Z';

export function createPainter() {
  const [front, back] = [new Path2D(upper), new Path2D(lower)];

  function half(pen: CanvasRenderingContext2D, wings: Wings, side: number, open: number) {
    pen.save();
    pen.scale(side * (0.16 + 0.84 * open), 1);
    const color = pen.createRadialGradient(2, 0, 1, 4, 0, 22);
    color.addColorStop(0, wings.base);
    color.addColorStop(0.6, wings.base);
    color.addColorStop(1, wings.tip);
    pen.lineWidth = 1.7;
    pen.strokeStyle = wings.edge;
    for (const wing of [back, front]) {
      pen.fillStyle = color;
      pen.fill(wing);
      pen.stroke(wing);
    }
    // Veins, and pale spots along the dark edge.
    pen.lineWidth = 0.6;
    pen.globalAlpha = 0.55;
    pen.beginPath();
    for (const [x, y] of [
      [17, -14],
      [18, -8],
      [12, -1],
      [12, 7],
      [8, 13],
    ] as const) {
      pen.moveTo(1.5, y > 0 ? 1 : -2);
      pen.quadraticCurveTo(x * 0.5, y * 0.65, x, y);
    }
    pen.stroke();
    pen.globalAlpha = 0.9;
    pen.fillStyle = '#fff';
    pen.beginPath();
    for (const [x, y, wide] of [
      [18.6, -13.6, 1.05],
      [18.9, -9.6, 0.8],
      [12.6, 11.4, 0.95],
    ] as const) {
      pen.moveTo(x + wide, y);
      pen.arc(x, y, wide, 0, Math.PI * 2);
    }
    pen.fill();
    pen.restore();
  }

  return function paint(pen: CanvasRenderingContext2D, one: Butterfly, wings: Wings, size: number) {
    const { x, y, heading, open, speed } = one;
    const high = Math.min(1, speed / 60);
    pen.save();
    // Higher above the page, its shadow is further away.
    pen.translate(x + 3 + high * 9, y + 4 + high * 17);
    pen.rotate(heading + Math.PI / 2);
    pen.scale(size, size);
    pen.fillStyle = `rgb(0 0 0 / ${0.2 - high * 0.11})`;
    for (const side of [1, -1]) {
      pen.save();
      pen.scale(side * (0.16 + 0.84 * open), 1);
      for (const wing of [back, front]) pen.fill(wing);
      pen.restore();
    }
    pen.restore();

    pen.save();
    pen.translate(x, y);
    pen.rotate(heading + Math.PI / 2);
    pen.scale(size, size);
    half(pen, wings, 1, open);
    half(pen, wings, -1, open);
    pen.strokeStyle = wings.edge;
    pen.lineCap = 'round';
    pen.lineWidth = 2.6;
    pen.beginPath();
    pen.moveTo(0, -5);
    pen.lineTo(0, 9);
    pen.stroke();
    pen.lineWidth = 0.7;
    pen.beginPath();
    for (const side of [1, -1]) {
      pen.moveTo(side * 0.6, -6);
      pen.quadraticCurveTo(side * 2, -11, side * 5, -13);
    }
    pen.stroke();
    pen.restore();
  };
}
