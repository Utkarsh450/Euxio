import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { instant, spring, springy } from '@/registry/core/motion';
import { capturePointer, rubberBand } from '@/registry/core/pointer';
import { beyond, toRatio, toValue, type Scale } from './elastic-slider.math';

interface Options extends Scale {
  bar: RefObject<HTMLElement | null>;
  value: number;
  onValueChange: (value: number) => void;
  disabled: boolean;
}

/** Pixels the bar can be pulled past its end. */
const PULL = 44;

export function useElasticSlider({ bar, value, onValueChange, disabled, ...scale }: Options) {
  const ratio = toRatio(value, scale);
  /** Where the pointer is, and how far the bar is still behind after a press far away. */
  const aim = useMotionValue(ratio);
  const lag = useMotionValue(0);
  const pull = useMotionValue(0);
  const swell = useMotionValue(0);
  const held = useRef<{ left: number; width: number } | null>(null);
  const reducedMotion = useReducedMotion();
  const calm = reducedMotion ? instant : spring;
  const lively = reducedMotion ? instant : springy;

  const fill = useTransform(() => `${Math.min(1, Math.max(0, aim.get() + lag.get())) * 100}%`);

  // The keyboard or the page changed the value.
  useEffect(() => {
    if (!held.current) animate(aim, ratio, calm);
  }, [ratio, aim, calm]);

  function follow(x: number) {
    const box = held.current;
    if (!box) return;
    const place = Math.min(1, Math.max(0, (x - box.left) / box.width));
    aim.set(place);
    if (!reducedMotion) pull.set(rubberBand(beyond(x, box.left, box.width), PULL));
    const next = toValue(place, scale);
    if (next !== value) onValueChange(next);
  }

  return {
    fill,
    pull,
    swell,
    grab: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || disabled || !bar.current) return;
      const { left, width } = bar.current.getBoundingClientRect();
      if (width === 0) return;
      capturePointer(event.currentTarget, event.pointerId);
      const before = aim.get() + lag.get();
      aim.stop();
      pull.stop();
      held.current = { left, width };
      follow(event.clientX);
      lag.set(before - aim.get());
      animate(lag, 0, calm);
      animate(swell, 1, lively);
    },
    move: (event: PointerEvent<HTMLElement>) => follow(event.clientX),
    letGo: () => {
      if (!held.current) return;
      held.current = null;
      animate(pull, 0, lively);
      animate(swell, 0, lively);
      animate(aim, toRatio(toValue(aim.get(), scale), scale), calm);
    },
  };
}
