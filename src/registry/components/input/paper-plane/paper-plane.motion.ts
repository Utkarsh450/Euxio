import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useEffectEvent } from 'react';
import { spring } from '@/registry/core/motion';
import { flightAt } from './paper-plane.folds';

export type PaperPhase = 'writing' | 'folding' | 'flying' | 'sent';

/** Folds, flies and unfolds the paper. It always starts from how the paper is right now. */
export function usePaper(phase: PaperPhase, onFolded: () => void, onFlown: () => void) {
  const fold = useMotionValue(0);
  const flight = useMotionValue(0);
  const still = useReducedMotion() ?? false;
  const folded = useEffectEvent(onFolded);
  const flown = useEffectEvent(onFlown);

  useEffect(() => {
    if (phase === 'folding') {
      const motion = animate(fold, 2, {
        duration: still ? 0 : 1.05,
        ease: [0.5, 0, 0.3, 1],
        onComplete: () => folded(),
      });
      return () => motion.stop();
    }
    if (phase === 'flying') {
      const motion = animate(flight, 1, {
        duration: still ? 0 : 0.95,
        ease: 'linear',
        onComplete: () => flown(),
      });
      return () => motion.stop();
    }
    if (phase === 'writing') {
      flight.set(0);
      const motion = animate(fold, 0, still ? { duration: 0 } : { ...spring, visualDuration: 0.5 });
      return () => motion.stop();
    }
    return undefined;
  }, [phase, fold, flight, still]);

  const pose = useTransform(flight, flightAt);
  const small = useTransform(fold, [0, 1, 2], [1, 0.8, 0.42]);
  return {
    fold,
    small,
    x: useTransform(pose, (now) => now.x),
    y: useTransform(() => pose.get().y - Math.max(0, fold.get() - 1) * 8),
    turn: useTransform(() => pose.get().turn * Math.max(0, fold.get() - 1)),
    opacity: useTransform(flight, [0, 0.75, 1], [1, 1, 0]),
    trail: useTransform(flight, [0.2, 0.9], [0, 1]),
    trailOpacity: useTransform(flight, [0.2, 0.35, 0.7, 1], [0, 1, 1, 0]),
  };
}
