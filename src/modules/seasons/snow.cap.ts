import { COLUMN, type Heap } from './seasons.heap';

/** Room above an edge for the snow lying on it. */
export const ROOM = 20;

const colors = {
  dark: { top: '#c3cfdf', bottom: '#7f93af', glint: '#e6edf6' },
  light: { top: '#e3edf8', bottom: '#a9c4e3', glint: '#6f9bd0' },
};

/** A short sparkle. `strength` goes from 0 to 1 and back. */
export interface Sparkle {
  column: number;
  strength: number;
}

/** Draws the soft snow on the edge of a card. */
export function drawCap(
  canvas: HTMLCanvasElement,
  { heights, drops }: Heap,
  { theme, ratio, sparkle }: { theme: keyof typeof colors; ratio: number; sparkle?: Sparkle },
) {
  const pen = canvas.getContext('2d');
  if (!pen) return;
  const color = colors[theme];
  const edge = (column: number) => ROOM + (drops[column] ?? 0);
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  const shade = pen.createLinearGradient(0, ROOM - 12, 0, ROOM + 5);
  shade.addColorStop(0, color.top);
  shade.addColorStop(1, color.bottom);
  pen.fillStyle = shade;
  pen.beginPath();
  pen.moveTo(0, edge(0));
  heights.forEach((snow, column) => pen.lineTo((column + 0.5) * COLUMN, edge(column) - snow));
  // Thick snow hangs a little over the edge.
  for (let column = heights.length - 1; column >= 0; column--) {
    const lip = (heights[column] ?? 0) * (0.2 + 0.1 * Math.sin(column / 7));
    pen.lineTo((column + 0.5) * COLUMN, edge(column) + lip);
  }
  pen.fill();
  if (!sparkle) return;
  const x = sparkle.column * COLUMN;
  const y = edge(sparkle.column) - (heights[sparkle.column] ?? 0);
  pen.globalAlpha = sparkle.strength;
  pen.fillStyle = color.glint;
  pen.fillRect(x, y - 3, 2, 8);
  pen.fillRect(x - 3, y, 8, 2);
  pen.globalAlpha = 1;
}
