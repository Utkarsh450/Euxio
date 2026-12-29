import { animate, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPaintLoop, type PaintLoop } from '@/registry/core/canvas';
import { isCovered, layTiles, type Tiles } from './pixel-swap.tiles';
import { createTrail } from './pixel-swap.trail';

interface SwapOptions {
  color: string | undefined;
  columns: number;
  duration: number;
}

/** Runs from 0 to 1 and back. Turning around halfway continues from the same picture. */
export function usePixelSwap({ color, columns, duration }: SwapOptions) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const tiles = useRef<Tiles | null>(null);
  const running = useRef<{ stop: () => void } | null>(null);
  const [trail] = useState(createTrail);
  const loop = useRef<PaintLoop | null>(null);
  const [open, setOpen] = useState(false);
  const [showsBack, setShowsBack] = useState(false);
  const reducedMotion = useReducedMotion();

  const paint = useCallback(() => {
    const element = canvas.current;
    const pen = element?.getContext('2d');
    const laid = tiles.current;
    if (!element || !pen || !laid) return;
    // One canvas pixel per tile. The browser scales it up with hard edges.
    if (element.width !== laid.columns) element.width = laid.columns;
    if (element.height !== laid.rows) element.height = laid.rows;
    pen.clearRect(0, 0, laid.columns, laid.rows);
    pen.fillStyle = color ?? getComputedStyle(element).color;
    for (const [at, turn] of laid.turns.entries()) {
      if (isCovered(turn, progress.current)) {
        pen.fillRect(at % laid.columns, Math.floor(at / laid.columns), 1, 1);
      }
    }
    for (const [at, part] of trail.left) {
      pen.globalAlpha = part;
      pen.fillRect(at % laid.columns, Math.floor(at / laid.columns), 1, 1);
    }
    pen.globalAlpha = 1;
  }, [color, trail]);

  useEffect(() => {
    if (!canvas.current) return undefined;
    const own = createPaintLoop(canvas.current, (seconds) => {
      const more = trail.fade(seconds);
      paint();
      return more;
    });
    loop.current = own;
    return () => own.destroy();
  }, [paint, trail]);

  /** Lights up the pixel at this place. Nothing happens before the first swap. */
  const mark = useCallback(
    (at: { x: number; y: number }) => {
      const laid = tiles.current;
      if (reducedMotion || !laid) return;
      const { columns: across, rows } = laid;
      trail.mark(Math.floor(at.x * across), Math.floor(at.y * rows), across, rows);
      loop.current?.wake();
    },
    [reducedMotion, trail],
  );

  const swap = useCallback(
    (next: boolean, from = { x: 0.5, y: 0.5 }) => {
      setOpen(next);
      running.current?.stop();
      const element = canvas.current;
      const goal = Number(next);
      if (reducedMotion || !element) {
        progress.current = goal;
        setShowsBack(next);
        paint();
        return;
      }
      // Tiles that are already on their way keep their turns.
      if (!tiles.current || progress.current === 0 || progress.current === 1) {
        // On the way back the tiles take turns the other way around, so they start there too.
        const start = next ? from : { x: 1 - from.x, y: 1 - from.y };
        // The numbers of the tiles may mean other places now.
        trail.clear();
        tiles.current = layTiles(columns, element.offsetWidth / element.offsetHeight || 1, start);
      }
      running.current = animate(progress.current, goal, {
        duration: duration * Math.abs(goal - progress.current),
        ease: 'linear',
        onUpdate: (value) => {
          progress.current = value;
          setShowsBack(value >= 0.5);
          paint();
        },
      });
    },
    [columns, duration, paint, reducedMotion, trail],
  );

  useEffect(() => () => running.current?.stop(), []);

  return { canvas, open, showsBack, swap, mark, lift: trail.lift };
}
