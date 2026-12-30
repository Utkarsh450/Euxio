import { motion, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { pullTo } from './magnetic.pull';
import type { MagneticProps } from './magnetic.types';

const loose = { stiffness: 210, damping: 15, mass: 0.5 } as const;

/** Leans toward the pointer before it is touched, and swings back when it leaves. */
export function Magnetic({
  strength = 0.35,
  reach = 48,
  className,
  children,
  ...props
}: MagneticProps) {
  const root = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion() ?? false;
  const x = useSpring(0, loose);
  const y = useSpring(0, loose);

  useEffect(() => {
    if (still) return undefined;
    // On the whole page, because the pull begins before the pointer is over it.
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !root.current) return;
      const pull = pullTo(
        event.clientX,
        event.clientY,
        root.current.getBoundingClientRect(),
        reach,
        strength,
      );
      x.set(pull.x);
      y.set(pull.y);
    };
    const rest = () => {
      x.set(0);
      y.set(0);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', rest);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', rest);
      rest();
    };
  }, [still, reach, strength, x, y]);

  return (
    // The outer one stays where it is, so what is measured does not run away.
    <span {...props} ref={root} className={cn('inline-block', className)}>
      <motion.span style={{ x, y }} className="inline-block">
        {children}
      </motion.span>
    </span>
  );
}
