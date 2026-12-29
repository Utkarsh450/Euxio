import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './use-reduced-motion';

/**
 * Walks through steps over and over while the element is on screen.
 * `durations` holds the milliseconds of each step and must not change between renders.
 * With reduced motion it stays on `still`.
 */
export function useSteps<T extends HTMLElement>(durations: readonly number[], still: number) {
  const ref = useRef<T>(null);
  const [step, setStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const isStill = useReducedMotion();

  useEffect(() => {
    if (!ref.current) return undefined;
    const view = new IntersectionObserver((entries) => {
      setIsVisible(entries.at(-1)?.isIntersecting ?? false);
    });
    view.observe(ref.current);
    return () => view.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || isStill) return undefined;
    const timer = setTimeout(() => setStep((step + 1) % durations.length), durations[step]);
    return () => clearTimeout(timer);
  }, [durations, isStill, isVisible, step]);

  return { ref, step: isStill ? still : step };
}
