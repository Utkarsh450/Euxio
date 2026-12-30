import { useAnimationFrame, useInView, useReducedMotion } from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import { scaleOf } from '@/registry/core/pointer';
import { stepsBetween, wanderAt, type Spot } from './picture-trail.path';

const LASTS = 1150;
/** How far each one leans, in turn. */
const leans = [-9, 6, -4, 10, -7, 3, 8, -5];

export function useTrail(gap: number, wanders: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const still = useReducedMotion() ?? false;
  const last = useRef<Spot | null>(null);
  const turn = useRef(0);
  const visited = useRef(false);
  const time = useRef(0);

  function show({ x, y }: Spot, way: Spot) {
    const frame = root.current;
    const all = frame?.querySelectorAll<HTMLElement>('[data-trail]');
    if (!all?.length) return;
    const count = turn.current;
    turn.current += 1;
    const one = all[count % all.length];
    if (!one) return;
    const lean = leans[count % leans.length] ?? 0;
    const at = (dx: number, dy: number, scale: number, angle: number) =>
      `translate(-50%, -50%) translate(${x + dx}px, ${y + dy}px) rotate(${angle}deg) scale(${scale})`;
    one.style.zIndex = String(count);
    one.getAnimations().forEach((animation) => animation.cancel());
    if (still) {
      one.animate(
        [
          { opacity: 0, transform: at(0, 0, 1, 0) },
          { opacity: 1, transform: at(0, 0, 1, 0), offset: 0.15 },
          { opacity: 1, transform: at(0, 0, 1, 0), offset: 0.7 },
          { opacity: 0, transform: at(0, 0, 1, 0) },
        ],
        { duration: LASTS },
      );
      return;
    }
    // It keeps some of the speed of the hand, and then it drops.
    one.animate(
      [
        {
          opacity: 0,
          transform: at(-way.x * 0.5, -way.y * 0.5, 0.35, lean * 2.4),
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        },
        { opacity: 1, offset: 0.1 },
        {
          opacity: 1,
          transform: at(way.x * 0.35, way.y * 0.35, 1, lean),
          offset: 0.5,
          easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)',
        },
        { opacity: 1, offset: 0.82 },
        { opacity: 0, transform: at(way.x * 0.5, way.y * 0.5 + 90, 0.62, lean * 1.8) },
      ],
      { duration: LASTS },
    );
  }

  function goTo(spot: Spot) {
    const from = last.current;
    if (!from) {
      last.current = spot;
      return;
    }
    const steps = stepsBetween(from, spot, gap);
    const end = steps.at(-1);
    if (!end) return;
    const far = Math.hypot(spot.x - from.x, spot.y - from.y) || 1;
    const way = { x: ((spot.x - from.x) / far) * gap, y: ((spot.y - from.y) / far) * gap };
    steps.forEach((step) => show(step, way));
    last.current = end;
  }

  useAnimationFrame((_, delta) => {
    const frame = root.current;
    if (!wanders || still || visited.current || !seen || !frame) return;
    time.current += Math.min(delta, 50) / 1000;
    goTo(wanderAt(time.current, frame.offsetWidth, frame.offsetHeight));
  });

  return {
    root,
    follow(event: PointerEvent<HTMLElement>) {
      const frame = event.currentTarget;
      const box = frame.getBoundingClientRect();
      const scale = scaleOf(frame);
      if (!visited.current) last.current = null;
      visited.current = true;
      goTo({ x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale });
    },
    leave() {
      last.current = null;
      visited.current = false;
    },
  };
}
