import {
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import { foils, leanAt } from './foil-card.foils';
import type { Foil } from './foil-card.types';

const soft = { stiffness: 170, damping: 22, mass: 0.7 } as const;

/** Where the light falls. It wanders by itself until somebody takes the card. */
export function useFoil(foil: Foil, max: number) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const still = useReducedMotion() ?? false;
  const held = useRef(false);
  const time = useRef(0);
  const goalX = useMotionValue(0.34);
  const goalY = useMotionValue(0.4);
  const x = useSpring(goalX, soft);
  const y = useSpring(goalY, soft);
  const lift = useSpring(0, soft);

  useAnimationFrame((_, delta) => {
    if (still || held.current || !seen) return;
    time.current += Math.min(delta, 50) / 1000;
    goalX.set(0.5 + Math.sin(time.current * 0.55) * 0.3);
    goalY.set(0.5 + Math.cos(time.current * 0.42) * 0.24);
  });

  const rotateX = useTransform(() => leanAt(x.get(), y.get(), max).rotateX);
  const rotateY = useTransform(() => leanAt(x.get(), y.get(), max).rotateY);
  /** How far the bands move, as a part of their sheet. It is larger than the card, so its edge never shows. */
  const shift = useTransform(() => ((x.get() - 0.5) * 0.9 + (y.get() - 0.5) * 0.6) * 26);
  const left = useTransform(x, (now) => now * 100);
  const top = useTransform(y, (now) => now * 100);
  const across = useTransform(() => 105 + (x.get() - 0.5) * 34);
  const shadowX = useTransform(x, (now) => (0.5 - now) * 34);
  const shadowY = useTransform(y, (now) => 22 + (0.5 - now) * 18);

  function follow(event: PointerEvent<HTMLElement>) {
    if (still) return;
    const box = event.currentTarget.getBoundingClientRect();
    held.current = true;
    goalX.set(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)));
    goalY.set(Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)));
    lift.set(1);
  }
  return {
    root,
    rotateX,
    rotateY,
    scale: useTransform(lift, (now) => 1 + now * 0.025),
    bands: useMotionTemplate`repeating-linear-gradient(${across}deg, ${foils[foil]} 34%)`,
    x: useMotionTemplate`${shift}%`,
    light: useMotionTemplate`radial-gradient(farthest-corner circle at ${left}% ${top}%, rgb(255 255 255 / 0.85) 0%, rgb(255 255 255 / 0.3) 22%, transparent 50%)`,
    window: useMotionTemplate`radial-gradient(farthest-corner circle at ${left}% ${top}%, #000 10%, rgb(0 0 0 / 0.78) 38%, rgb(0 0 0 / 0.42) 85%)`,
    shadow: useMotionTemplate`${shadowX}px ${shadowY}px 44px -16px rgb(0 0 0 / 0.5)`,
    follow,
    rest: () => {
      held.current = false;
      lift.set(0);
    },
  };
}
