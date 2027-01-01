import { animate, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { overlap, placeCard, type Box } from './feature-tour.place';

const RING = 6;
/** Half of the little square that makes the arrow. */
const ARROW = 6;

const boxOf = (element: Element): Box => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, width, height };
};
const findTarget = (root: HTMLElement, name: string) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-tour]')).find(
    (element) => element.dataset['tour'] === name,
  );

/** Moves one card and one ring from element to element, and follows them when the page changes size. */
export function useTourPosition(
  root: RefObject<HTMLElement | null>,
  card: RefObject<HTMLElement | null>,
  target: string,
) {
  const values = {
    x: useMotionValue(0),
    y: useMotionValue(0),
    arrowX: useMotionValue(0),
    arrowY: useMotionValue(0),
    ringX: useMotionValue(0),
    ringY: useMotionValue(0),
    ringWidth: useMotionValue(0),
    ringHeight: useMotionValue(0),
  };
  const shown = useRef(false);
  const reducedMotion = useReducedMotion() ?? false;

  const glide = (value: MotionValue<number>, to: number) => {
    // The first time it is simply there. After that it travels, from wherever it is now.
    if (shown.current) animate(value, to, reducedMotion ? instant : spring);
    else value.set(to);
  };
  const place = useEffectEvent(() => {
    const element = root.current && findTarget(root.current, target);
    if (!root.current || !card.current || !element) return;
    const area = boxOf(root.current);
    const box = boxOf(element);
    const size = { width: card.current.offsetWidth, height: card.current.offsetHeight };
    const screen = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
    const next = placeCard(box, size, overlap(area, screen));
    // Everything is counted from the corner of the tour, so it scrolls along by itself.
    glide(values.x, next.x - area.x);
    glide(values.y, next.y - area.y);
    glide(values.arrowX, next.arrow - ARROW);
    glide(values.arrowY, (next.side === 'below' ? 0 : size.height) - ARROW);
    glide(values.ringX, box.x - area.x - RING);
    glide(values.ringY, box.y - area.y - RING);
    glide(values.ringWidth, box.width + RING * 2);
    glide(values.ringHeight, box.height + RING * 2);
    shown.current = true;
  });

  useLayoutEffect(() => {
    const element = root.current && findTarget(root.current, target);
    if (element) {
      const { top, bottom } = element.getBoundingClientRect();
      if (top < 0 || bottom > window.innerHeight) element.scrollIntoView({ block: 'center' });
    }
    place();
  }, [root, target]);

  useEffect(() => {
    const watcher = new ResizeObserver(() => place());
    if (root.current) watcher.observe(root.current);
    if (card.current) watcher.observe(card.current);
    return () => watcher.disconnect();
  }, [root, card]);

  return values;
}
