import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { addInk, visibleInk } from './signature-pad.ink';
import type { InkPoint, Stroke } from './signature-pad.types';

export function useInk(onStrokes: (strokes: readonly Stroke[]) => void) {
  const [strokes, setStrokes] = useState<readonly Stroke[]>([]);
  const [current, setCurrent] = useState<Stroke | null>(null);
  /** Less than 1 while Clear is taking the ink back. */
  const [amount, setAmount] = useState(1);
  /** Pointer events can arrive faster than React draws, so the live stroke is kept here. */
  const live = useRef<InkPoint[] | null>(null);
  /** The newest real place of the pen. The drawn line trails it slightly. */
  const tip = useRef<InkPoint | null>(null);
  const frame = useRef(0);
  const rewind = useRef<AnimationPlaybackControls | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(
    () => () => {
      rewind.current?.stop();
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  function save(next: readonly Stroke[]) {
    setStrokes(next);
    onStrokes(next);
  }
  function finishRewind() {
    rewind.current?.stop();
    rewind.current = null;
    setStrokes([]);
    setAmount(1);
  }

  return {
    visible: visibleInk(current ? [...strokes, current] : strokes, amount),
    /** While clearing, the pad already counts as empty. */
    empty: amount < 1 || (strokes.length === 0 && !current),
    begin: (point: InkPoint) => {
      if (rewind.current) finishRewind();
      live.current = [point];
      tip.current = point;
      setCurrent([point]);
    },
    extend: (points: readonly InkPoint[]) => {
      if (!live.current) return;
      for (const point of points) addInk(live.current, point);
      tip.current = points.at(-1) ?? tip.current;
      // A pen can report hundreds of places a second. Drawing once per frame is enough.
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        if (live.current) setCurrent([...live.current]);
      });
    },
    end: () => {
      if (!live.current) return;
      const stroke = live.current;
      live.current = null;
      cancelAnimationFrame(frame.current);
      const last = stroke.at(-1);
      const end = tip.current;
      if (last && end && Math.hypot(end.x - last.x, end.y - last.y) > 0.3) stroke.push(end);
      setCurrent(null);
      save([...strokes, stroke]);
    },
    undo: () => save(strokes.slice(0, -1)),
    clear: () => {
      onStrokes([]);
      if (reducedMotion) {
        finishRewind();
        return;
      }
      setAmount(0.999);
      rewind.current = animate(1, 0, {
        duration: Math.min(0.7, 0.25 + strokes.flat().length / 600),
        ease: 'easeInOut',
        onUpdate: (now) => setAmount(Math.min(0.999, now)),
        onComplete: finishRewind,
      });
    },
  };
}
