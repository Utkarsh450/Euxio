/** The bubble is painted once at this size, and then only copied. */
const SIZE = 256;
const MIDDLE = SIZE / 2;

function sheet(paint: (pen: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const pen = canvas.getContext('2d');
  if (pen) paint(pen);
  return canvas;
}

/** The colored film: strong at the rim, almost nothing in the middle. */
export const filmOf = (colors: readonly string[]) =>
  sheet((pen) => {
    const around = pen.createConicGradient(0, MIDDLE, MIDDLE);
    const ring = [...colors, ...colors, colors[0] ?? '#fff'];
    for (const [at, color] of ring.entries()) around.addColorStop(at / (ring.length - 1), color);
    pen.fillStyle = around;
    pen.beginPath();
    pen.arc(MIDDLE, MIDDLE, MIDDLE - 2, 0, Math.PI * 2);
    pen.fill();
    // Thinner toward the middle, a little off center so it does not look like a plain ring.
    pen.globalCompositeOperation = 'destination-in';
    const thin = pen.createRadialGradient(
      MIDDLE * 0.94,
      MIDDLE * 0.94,
      MIDDLE * 0.2,
      MIDDLE,
      MIDDLE,
      MIDDLE - 1,
    );
    for (const [at, alpha] of [
      [0, 0.05],
      [0.45, 0.1],
      [0.72, 0.24],
      [0.9, 0.55],
      [0.97, 0.95],
      [1, 0.4],
    ] as const) {
      thin.addColorStop(at, `rgb(0 0 0 / ${alpha})`);
    }
    pen.fillStyle = thin;
    pen.fillRect(0, 0, SIZE, SIZE);
  });

/** The window that shines on every bubble, and its small twin below. It does not turn. */
export const shineOf = () =>
  sheet((pen) => {
    pen.lineCap = 'round';
    pen.strokeStyle = '#fff';
    pen.filter = 'blur(2px)';
    pen.globalAlpha = 0.95;
    pen.lineWidth = 13;
    pen.beginPath();
    pen.arc(MIDDLE, MIDDLE, MIDDLE * 0.76, Math.PI * 1.12, Math.PI * 1.36);
    pen.stroke();
    pen.lineWidth = 10;
    pen.beginPath();
    pen.arc(MIDDLE, MIDDLE, MIDDLE * 0.76, Math.PI * 1.44, Math.PI * 1.46);
    pen.stroke();
    pen.globalAlpha = 0.5;
    pen.lineWidth = 6;
    pen.beginPath();
    pen.arc(MIDDLE, MIDDLE, MIDDLE * 0.82, Math.PI * 0.16, Math.PI * 0.34);
    pen.stroke();
  });
