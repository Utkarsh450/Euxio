import { useMotionTemplate, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef } from 'react';
import { angleTo, shortWay, strengthAt } from './glow-border.light';

const soft = { stiffness: 180, damping: 26, mass: 0.5 } as const;

/** Follows the pointer on the whole page, because the light starts before it reaches the card. */
export function useGlow(reach: number, spread: number, color: string) {
  const root = useRef<HTMLDivElement>(null);
  const angle = useSpring(0, soft);
  const strength = useSpring(0, soft);
  const reducedMotion = useReducedMotion();
  const background = useMotionTemplate`conic-gradient(from calc(${angle}deg - ${spread}deg), transparent, ${color} ${spread}deg, transparent ${spread * 2}deg)`;

  useEffect(() => {
    let frame = 0;
    let target = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const area = root.current?.getBoundingClientRect();
        if (!area) return;
        const pointer = { x: event.clientX, y: event.clientY };
        const next = strengthAt(pointer, area, reach);
        target = shortWay(target, angleTo(pointer, area));
        // A dark edge may turn at once. Nobody sees it.
        if (reducedMotion || strength.get() < 0.01) angle.jump(target);
        else angle.set(target);
        if (reducedMotion) strength.jump(next);
        else strength.set(next);
      });
    };
    const leave = () => strength.set(0);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [angle, strength, reach, reducedMotion]);

  return { root, background, strength };
}
