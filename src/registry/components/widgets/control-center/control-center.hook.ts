import { useMotionValue, useReducedMotion, animate } from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import { instant, springy } from '@/registry/core/motion';
import { capturePointer, rubberBand, scaleOf } from '@/registry/core/pointer';
import { clamp, draggedTo } from './control-center.logic';

/** Drags from wherever you touch it, without a jump. Past its ends the slider stretches a little. */
export function useTallSlider(value: number, onValueChange: (value: number) => void) {
  const stretch = useMotionValue(0);
  const drag = useRef<{ y: number; value: number; height: number } | null>(null);
  const still = useReducedMotion();

  function release() {
    if (!drag.current) return;
    drag.current = null;
    animate(stretch, 0, still ? instant : springy);
  }

  return {
    stretch,
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0) return;
        const element = event.currentTarget;
        capturePointer(element, event.pointerId);
        stretch.stop();
        const height = element.offsetHeight * scaleOf(element);
        drag.current = { y: event.clientY, value, height };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (!drag.current) return;
        const { y, value: start, height } = drag.current;
        const wanted = draggedTo(start, y - event.clientY, height);
        const next = clamp(wanted);
        onValueChange(Math.round(next));
        stretch.set(still ? 0 : rubberBand(wanted - next, 26));
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
    },
  };
}
