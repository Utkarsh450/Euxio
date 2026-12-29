import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { instant, springy } from '@/registry/core/motion';
import { capturePointer } from '@/registry/core/pointer';
import { starAt } from './star-rating.math';
import { playSound } from '@/registry/core/sound';

interface Options {
  value: number | null;
  count: number;
  onValueChange: (value: number) => void;
}

/** The color follows the pointer. Letting go, a click or the arrow keys choose. */
export function useStarRating({ value, count, onValueChange }: Options) {
  const [pointed, setPointed] = useState<number | null>(null);
  const press = useRef<{ star: number; moved: boolean } | null>(null);
  /** The click after a drag belongs to the star where the drag began. */
  const dragged = useRef(false);
  const shown = pointed ?? value;
  const filled = useMotionValue(shown ?? 0);
  const transition = useReducedMotion() ? instant : springy;

  useEffect(() => {
    animate(filled, shown ?? 0, transition);
  }, [filled, shown, transition]);

  function starUnder(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.parentElement?.getBoundingClientRect();
    return box ? starAt(event.clientX - box.left, box.width, count) : 1;
  }

  return {
    shown,
    filled,
    choose: (star: number) => {
      if (dragged.current) dragged.current = false;
      else {
        playSound('note', star - 1);
        onValueChange(star);
      }
    },
    handlers: {
      onKeyDown: () => {
        dragged.current = false;
        setPointed(null);
      },
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        dragged.current = false;
        if (event.button !== 0) return;
        capturePointer(event.currentTarget, event.pointerId);
        press.current = { star: starUnder(event), moved: false };
        setPointed(press.current.star);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const star = starUnder(event);
        if (press.current) {
          press.current.moved ||= star !== press.current.star;
          if (star !== pointed) playSound('note', star - 1);
        } else if (event.pointerType !== 'mouse') return;
        setPointed(star);
      },
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        if (press.current?.moved) {
          dragged.current = true;
          onValueChange(starUnder(event));
        }
        press.current = null;
        if (event.pointerType !== 'mouse') setPointed(null);
      },
      onPointerCancel: () => {
        press.current = null;
        setPointed(null);
      },
      onPointerLeave: () => {
        if (!press.current) setPointed(null);
      },
    },
  };
}
