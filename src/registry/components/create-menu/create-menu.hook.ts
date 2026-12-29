import {
  animate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { useState, type RefObject } from 'react';
import { instant } from '@/registry/core/motion';
import { hiddenEdges } from './create-menu.reveal';
import type { CreateMenuAlign } from './create-menu.types';

const grow = { type: 'spring', bounce: 0, visualDuration: 0.32 } as const;
const shrink = { type: 'spring', bounce: 0, visualDuration: 0.22 } as const;

const sizeOf = (element: HTMLElement | null) => ({
  width: element?.offsetWidth ?? 0,
  height: element?.offsetHeight ?? 0,
});

/** Uncovers the menu from the shape of the button. It can turn around at any moment. */
export function useReveal(
  trigger: RefObject<HTMLElement | null>,
  menu: RefObject<HTMLElement | null>,
  align: CreateMenuAlign,
) {
  /** 0 looks like the button, 1 is the whole menu. */
  const progress = useMotionValue(0);
  const [edges, setEdges] = useState({ left: 0, right: 0, bottom: 0 });
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();
  const right = useTransform(progress, (now) => (1 - now) * edges.right);
  const bottom = useTransform(progress, (now) => (1 - now) * edges.bottom);
  const left = useTransform(progress, (now) => (1 - now) * edges.left);
  const clipPath = useMotionTemplate`inset(0px ${right}px ${bottom}px ${left}px round 22px)`;

  return {
    clipPath,
    visible,
    /** Where the button's own text sits inside the menu. */
    left: edges.left,
    contentOpacity: useTransform(progress, [0.2, 0.8], [0, 1]),
    ghostOpacity: useTransform(progress, [0, 0.4], [1, 0]),
    ghostTurn: useTransform(progress, [0, 1], [0, 90]),
    show: () => {
      setEdges(hiddenEdges(sizeOf(trigger.current), sizeOf(menu.current), align));
      setVisible(true);
      animate(progress, 1, reducedMotion ? instant : grow);
    },
    hide: () => {
      void animate(progress, 0, {
        ...(reducedMotion ? instant : shrink),
        onComplete: () => setVisible(false),
      });
    },
  };
}
