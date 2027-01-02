import type { Rgb } from '@/registry/core/canvas';

const MONO = 'ui-monospace, Menlo, Consolas, monospace';
/** Space for one letter, in the pixels of the drawing, and how much finer it is kept. */
const CELL = 16;
const FINE = 4;
export interface Letters {
  /** Draws one letter in the middle of where the pen is. */
  put: (pen: CanvasRenderingContext2D, letter: string) => void;
}

/**
 * Letters as small pictures. A browser draws text anew for every new angle, and here each letter
 * has one of its own in every frame. A picture can be turned for almost nothing.
 */
export function createLetters(letters: string, color: Rgb): Letters {
  const all = [...new Set(letters)];
  const places = new Map(all.map((letter, i) => [letter, i]));
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(1, all.length) * CELL * FINE;
  sheet.height = CELL * FINE;
  const ink = sheet.getContext('2d');
  if (ink) {
    ink.scale(FINE, FINE);
    ink.font = `800 11.5px ${MONO}`;
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.fillStyle = `rgb(${color.map((part) => Math.round(part * 255)).join(' ')})`;
    for (const [i, letter] of all.entries()) ink.fillText(letter, (i + 0.5) * CELL, CELL / 2);
  }
  return {
    put(pen, letter) {
      const at = places.get(letter);
      if (at === undefined) return;
      const size = CELL * FINE;
      pen.drawImage(sheet, at * size, 0, size, size, -CELL / 2, -CELL / 2, CELL, CELL);
    },
  };
}
