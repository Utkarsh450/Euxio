import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useRef, useState, type RefObject } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { clampPosition, GRAB, positionAt } from './image-compare.position';

const quick = { ...spring, visualDuration: 0.2 } as const;
/** Closer than this, in percent, the divider sticks to the pointer. */
const CAUGHT = 1;

export function useDivider(root: RefObject<HTMLElement | null>, start: number) {
  const position = useMotionValue(clampPosition(start));
  const [value, setValue] = useState(Math.round(clampPosition(start)));
  /** Pixels between the pointer and the divider, or null when nobody is dragging. */
  const grip = useRef<number | null>(null);
  /** Where the divider is heading, so quick key presses add up. */
  const target = useRef(clampPosition(start));
  /** True while the divider is still on its way to a pointer that pressed far from it. */
  const catching = useRef(false);
  const reducedMotion = useReducedMotion();

  useMotionValueEvent(position, 'change', (now) => setValue(Math.round(now)));

  const box = () => root.current?.getBoundingClientRect() ?? { left: 0, width: 0 };
  function glide(to: number) {
    target.current = clampPosition(to);
    animate(position, target.current, reducedMotion ? instant : spring);
  }

  /** Heads for the pointer, keeping the speed it already has. */
  function chase(to: number) {
    target.current = to;
    animate(position, to, reducedMotion ? instant : quick);
  }

  return {
    position,
    value,
    glide,
    nudge: (by: number) => glide(target.current + by),
    grab: (x: number) => {
      const { left, width } = box();
      const distance = x - (left + (position.get() / 100) * width);
      const near = Math.abs(distance) <= GRAB;
      grip.current = near ? distance : 0;
      catching.current = !near;
      if (near) position.stop();
      else chase(positionAt(x, left, width));
    },
    move: (x: number) => {
      if (grip.current === null) return;
      const { left, width } = box();
      const to = positionAt(x - grip.current, left, width);
      if (catching.current && Math.abs(to - position.get()) > CAUGHT) {
        chase(to);
        return;
      }
      catching.current = false;
      target.current = to;
      position.stop();
      position.set(to);
    },
    letGo: () => {
      grip.current = null;
    },
  };
}
