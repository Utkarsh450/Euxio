import { colors, shapes, type LeafSeason, type Shape, type Theme } from './leaf.shapes';

const TURNS = 16;
/** How wide a leaf looks while it tumbles, from its edge to its face. */
const WIDTHS = [0.3, 0.6, 0.85, 1] as const;

/** Turns a leaf and squeezes it, block by block, so it stays made of whole blocks. */
export function turnShape(shape: Shape, angle: number, width: number): string[] {
  const rows = shape.length;
  const columns = shape[0]?.length ?? 0;
  const size = Math.ceil(Math.hypot(rows, columns)) | 1;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const middle = (size - 1) / 2;
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (__, x) => {
      const across = ((x - middle) * cos + (y - middle) * sin) / width;
      const down = (y - middle) * cos - (x - middle) * sin;
      const from = shape[Math.round(down + (rows - 1) / 2)];
      return from?.[Math.round(across + (columns - 1) / 2)] ?? '.';
    }).join(''),
  );
}

export interface LeafLook {
  /** Any number from 0 to 1 for each. */
  shape: number;
  color: number;
  /** In radians. */
  angle: number;
  /** From 0, seen from its edge, to 1, seen from the front. */
  open: number;
}

const pick = (count: number, value: number) => Math.min(count - 1, Math.floor(value * count));

/** Draws every view of a leaf once, on a small canvas with one pixel for each block. */
export function createLeaves(season: LeafSeason, theme: Theme) {
  const drawn = new Map<string, HTMLCanvasElement>();

  return function leaf(look: LeafLook): HTMLCanvasElement {
    const shapeAt = pick(shapes[season].length, look.shape);
    const colorAt = pick(colors[season][theme].length, look.color);
    const turn = ((Math.round((look.angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS;
    const widthAt = pick(WIDTHS.length, look.open);
    const key = `${shapeAt} ${colorAt} ${turn} ${widthAt}`;
    const known = drawn.get(key);
    if (known) return known;

    const blocks = turnShape(
      shapes[season][shapeAt] ?? [],
      (turn / TURNS) * Math.PI * 2,
      WIDTHS[widthAt] ?? 1,
    );
    const [face, vein, light] = colors[season][theme][colorAt] ?? ['', '', ''];
    const canvas = document.createElement('canvas');
    canvas.width = blocks.length;
    canvas.height = blocks.length;
    const pen = canvas.getContext('2d');
    blocks.forEach((line, y) =>
      line.split('').forEach((block, x) => {
        if (!pen || block === '.') return;
        // The light comes from above, whichever way the leaf lies.
        const isUpper = (blocks[y - 1]?.[x] ?? '.') === '.';
        pen.fillStyle = block === 'o' ? vein : isUpper ? light : face;
        pen.fillRect(x, y, 1, 1);
      }),
    );
    drawn.set(key, canvas);
    return canvas;
  };
}
