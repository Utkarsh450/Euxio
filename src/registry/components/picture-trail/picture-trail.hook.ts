import { useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react';
import { createPaintLoop, type PaintLoop } from '@/registry/core/canvas';
import { scaleOf } from '@/registry/core/pointer';
import { stepsBetween, wanderAt, type Spot } from './picture-trail.path';

const LASTS = 1150;
/** How far each one leans, in turn. */
const leans = [-9, 6, -4, 10, -7, 3, 8, -5];

export function useTrail(gap: number, wanders: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const last = useRef<Spot | null>(null);
  const turn = useRef(0);
  const visited = useRef(false);
  const loop = useRef<PaintLoop | null>(null);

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

  const wander = useEffectEvent((seconds: number) => {
    const frame = root.current;
    if (frame) goTo(wanderAt(seconds, frame.offsetWidth, frame.offsetHeight));
  });
  // It rests while nobody can see it, and while somebody leads the trail.
  useEffect(() => {
    if (!wanders || still || !root.current) return undefined;
    let time = 0;
    const made = createPaintLoop(root.current, (seconds) => {
      if (visited.current) return false;
      time += seconds;
      wander(time);
      return true;
    });
    loop.current = made;
    return () => {
      made.destroy();
      loop.current = null;
    };
  }, [wanders, still]);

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
      loop.current?.wake();
    },
  };
}
