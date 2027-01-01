import { animate, useMotionValue, useReducedMotion, type PanInfo } from 'motion/react';
import { useRef, useState } from 'react';
import { instant } from '@/registry/core/motion';
import { clamp, resist, restingPlace } from './cover-flow.place';

const settle = { type: 'spring', stiffness: 210, damping: 27, mass: 0.9 } as const;

/** Which cover is in front, and how it gets there: by click, key, drag or flick. */
export function useCoverFlow(
  count: number,
  defaultIndex: number,
  onIndexChange?: (index: number) => void,
) {
  const [index, setIndex] = useState(clamp(defaultIndex, count));
  const position = useMotionValue(index);
  const reducedMotion = useReducedMotion();
  const start = useRef(0);
  const dragged = useRef(false);

  function goTo(next: number, speed = 0) {
    const place = clamp(next, count);
    animate(position, place, reducedMotion ? instant : { ...settle, velocity: speed });
    if (place === index) return;
    setIndex(place);
    onIndexChange?.(place);
  }

  return {
    index,
    position,
    goTo,
    /** True while the click that ends a drag arrives, so letting go chooses nothing. */
    wasDragged: () => dragged.current,
    pan: {
      onPointerDown: () => {
        dragged.current = false;
      },
      onPanStart: () => {
        dragged.current = true;
        position.stop();
        start.current = position.get();
      },
      /** `size` is the width of one cover in pixels. */
      onPan: (info: PanInfo, size: number) => {
        position.set(resist(start.current - info.offset.x / (size * 0.62), count));
      },
      onPanEnd: (info: PanInfo, size: number) => {
        const speed = -info.velocity.x / (size * 0.62);
        goTo(restingPlace(position.get(), speed, count), speed);
      },
    },
  };
}
