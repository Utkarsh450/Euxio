import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, type FocusEvent, type PointerEvent } from 'react';
import { liquidPath } from './flood-button.liquid';

/** Floods from where the pointer comes in, and drains to where it goes. The keyboard floods from the middle. */
export function useFlood() {
  const still = useReducedMotion() ?? false;
  const level = useMotionValue(0);
  const place = useRef({ x: 0, y: 0, width: 1, height: 1 });
  const wet = useRef({ pointer: false, focus: false });
  const running = useRef<{ stop: () => void } | null>(null);
  const clipPath = useTransform(level, (now) =>
    // Without movement it only fades, so all of it is there.
    still ? 'none' : `path('${liquidPath({ ...place.current, level: now })}')`,
  );
  const opacity = useTransform(level, (now) => (still ? now : 1));
  useEffect(() => () => running.current?.stop(), []);

  function flow(root: HTMLElement, from?: { clientX: number; clientY: number }) {
    const box = root.getBoundingClientRect();
    const scale = root.offsetWidth / (box.width || 1);
    place.current = {
      x: (from ? from.clientX - box.left : box.width / 2) * scale,
      y: (from ? from.clientY - box.top : box.height / 2) * scale,
      width: root.offsetWidth,
      height: root.offsetHeight,
    };
    const goal = Number(wet.current.pointer || wet.current.focus);
    running.current?.stop();
    running.current = animate(
      level,
      goal,
      still
        ? { duration: 0.12 }
        : { type: 'spring', bounce: 0, visualDuration: goal ? 0.46 : 0.38, restDelta: 0.002 },
    );
  }

  return {
    clipPath,
    opacity,
    enter: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'touch') return;
      wet.current.pointer = true;
      flow(event.currentTarget, event);
    },
    leave: (event: PointerEvent<HTMLElement>) => {
      if (!wet.current.pointer) return;
      wet.current.pointer = false;
      flow(event.currentTarget, event);
    },
    /** A finger has no hover, so the flood comes with the press and goes when it lifts. */
    press: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'touch') return;
      wet.current.pointer = true;
      flow(event.currentTarget, event);
    },
    focus: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.matches(':focus-visible')) return;
      wet.current.focus = true;
      if (!wet.current.pointer) flow(event.currentTarget);
    },
    blur: (event: FocusEvent<HTMLElement>) => {
      if (!wet.current.focus) return;
      wet.current.focus = false;
      if (!wet.current.pointer) flow(event.currentTarget);
    },
  };
}
