import { useMotionTemplate, useReducedMotion, useSpring } from 'motion/react';
import { createContext, useContext, type PointerEvent } from 'react';
import type { MotionValue } from 'motion/react';
import { leanFor } from './tilt-card.lean';

const soft = { stiffness: 260, damping: 26, mass: 0.6 } as const;

/** 0 while the card lies flat, 1 while it leans. Layers rise with it. */
const LiftContext = createContext<MotionValue<number> | null>(null);
export const LiftProvider = LiftContext.Provider;
export const useLift = () => useContext(LiftContext);

export function useTilt(max: number) {
  const rotateX = useSpring(0, soft);
  const rotateY = useSpring(0, soft);
  const lift = useSpring(0, soft);
  const lightX = useSpring(50, soft);
  const lightY = useSpring(50, soft);
  const glare = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgb(255 255 255 / 0.28), transparent 60%)`;
  const reducedMotion = useReducedMotion();

  /** Listens on the frame that stays flat. The leaning card itself would move under the pointer. */
  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (reducedMotion || event.pointerType === 'touch') return;
    const lean = leanFor(
      { x: event.clientX, y: event.clientY },
      event.currentTarget.getBoundingClientRect(),
      max,
    );
    rotateX.set(lean.rotateX);
    rotateY.set(lean.rotateY);
    lightX.set(lean.lightX);
    lightY.set(lean.lightY);
    lift.set(1);
  }
  function rest() {
    rotateX.set(0);
    rotateY.set(0);
    lift.set(0);
  }

  return { rotateX, rotateY, lift, glare, onPointerMove, rest };
}
