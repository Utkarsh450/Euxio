import { useEffect, useRef } from 'react';
import { playSketch } from './sketch.engine';

/** Connects the drawing to the elements on the page. */
export function useSketch(isStill: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const painter = useRef<HTMLDivElement>(null);
  const eraser = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!stage.current || !canvas.current || !painter.current || !eraser.current) return undefined;
    if (!ring.current || !arrow.current || !line.current) return undefined;
    return playSketch(
      {
        stage: stage.current,
        canvas: canvas.current,
        words: { ring: ring.current, arrow: arrow.current, line: line.current },
        mascots: { painter: painter.current, eraser: eraser.current },
      },
      isStill,
    );
  }, [isStill]);

  return { stage, canvas, painter, eraser, words: { ring, arrow, line } };
}
