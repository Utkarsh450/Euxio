import type { Season } from '@/shared/lib/season';
import type { Heap } from './seasons.heap';
import { leafMaterial } from './leaf.pile';
import type { Theme } from './leaf.shapes';
import type { Gust } from './leaf.wind';
import { drawCap, ROOM, type Sparkle } from './snow.cap';
import { drawGround } from './snow.ground';

/** Where a pile is on the screen. */
export interface Pile {
  heap: Heap;
  isGround: boolean;
  /** Where the first column begins, and the line that the pile lies on. */
  left: number;
  edge: number;
  /** Pixels for one column, and for one step of height. */
  column: number;
  step: number;
  /** The part of the pile that always stays. */
  rest: number;
}

/** What the pointer did since the last frame. */
export interface Touch {
  gust: Gust | null;
  tap: { x: number; y: number } | null;
  seconds: number;
}

/** How the things that fall in one season lie on a card and on the ground. */
export interface Material {
  /** Snow sparkles now and then. */
  glints: boolean;
  /** Pixels above a card that it needs. */
  room: number;
  /** How many land for each flake of snow. */
  landings: number;
  /** For what can be moved with the pointer. Gives true if the pile looks different now. */
  play?: (pile: Pile, touch: Touch) => boolean;
  drawCap: (
    canvas: HTMLCanvasElement,
    heap: Heap,
    options: { ratio: number; sparkle?: Sparkle },
  ) => void;
  drawGround: (canvas: HTMLCanvasElement, heap: Heap) => void;
}

const snowMaterial = (theme: Theme): Material => ({
  glints: true,
  room: ROOM,
  landings: 1,
  drawCap: (canvas, heap, options) => drawCap(canvas, heap, { theme, ...options }),
  drawGround: (canvas, heap) => drawGround(canvas, heap, theme),
});

export const materialOf = (season: Exclude<Season, 'summer'>, theme: Theme): Material =>
  season === 'winter' ? snowMaterial(theme) : leafMaterial(season, theme);
