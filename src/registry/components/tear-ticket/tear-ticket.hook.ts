import { animate, useMotionValue, useReducedMotion, type PanInfo } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from 'react';
import { instant, spring, springy } from '@/registry/core/motion';
import { capturePointer } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { GIVES_WAY, hingeOf, isFlick, openAngle, pulled } from './tear-ticket.pull';

type Hinge = ReturnType<typeof hingeOf>;
/** Where a stub that is gone ends up, below the ticket. */
const FALLEN = 150;

/** The stub under the hand: first it opens like paper, then it comes off and follows. */
export function useTear(torn: boolean, onTornChange: (torn: boolean) => void) {
  const still = useReducedMotion() ?? false;
  const x = useMotionValue(0);
  const y = useMotionValue(torn ? FALLEN : 0);
  const rotate = useMotionValue(0);
  const opacity = useMotionValue(torn ? 0 : 1);
  const [hinge, setHinge] = useState<Hinge>('left');
  const [held, setHeld] = useState(false);
  /** Set while it is in the hand and already off: where the pull was at that moment. */
  const loose = useRef<{ x: number; y: number } | null>(null);
  const clicks = useRef(0);
  const first = useRef(true);

  function fall(speed = 0) {
    if (still) {
      animate(opacity, 0, { duration: 0.2 });
      return;
    }
    const turn = Math.sign(rotate.get()) || 1;
    animate(y, Math.max(FALLEN, y.get() + 90), { ...spring, visualDuration: 0.5, velocity: speed });
    animate(rotate, rotate.get() + turn * 10, { ...spring, visualDuration: 0.5 });
    animate(opacity, 0, { duration: 0.32, delay: 0.08 });
  }
  function rest(fresh: boolean) {
    if (fresh) {
      x.jump(0);
      rotate.jump(0);
      y.jump(still ? 0 : 36);
    }
    const move = still ? instant : springy;
    animate(x, 0, move);
    animate(y, 0, move);
    animate(rotate, 0, move);
    animate(opacity, 1, { duration: 0.2 });
  }

  const follow = useEffectEvent((off: boolean) => {
    loose.current = null;
    if (off) fall(y.getVelocity());
    else rest(opacity.get() < 0.5);
  });
  useEffect(() => {
    if (first.current) first.current = false;
    else follow(torn);
  }, [torn]);

  function letGo(speed: number, distance: number) {
    setHeld(false);
    const off = loose.current !== null || isFlick(distance, speed);
    if (off) onTornChange(true);
    else rest(false);
  }

  return {
    hinge,
    held,
    style: { x, y, rotate, opacity },
    grab: (event: PointerEvent<HTMLElement>) => {
      if (torn || event.button !== 0) return;
      capturePointer(event.currentTarget, event.pointerId);
      const box = event.currentTarget.getBoundingClientRect();
      // Caught on its way back it keeps its corner, or it would jump.
      if (Math.abs(rotate.get()) < 0.2) setHinge(hingeOf(event.clientX - box.left, box.width));
      clicks.current = 0;
      setHeld(true);
    },
    pull: (_: unknown, { offset }: PanInfo) => {
      if (torn) return;
      const distance = pulled(offset.x, offset.y);
      const way = hinge === 'left' ? 1 : -1;
      if (!loose.current) {
        rotate.set(way * openAngle(distance));
        const step = Math.floor(distance / 14);
        if (step > clicks.current) playSound('tick', step);
        clicks.current = step;
        if (distance < GIVES_WAY) return;
        loose.current = { x: offset.x, y: offset.y };
        playSound('pop');
      }
      x.set(offset.x - loose.current.x);
      y.set(offset.y - loose.current.y);
    },
    release: (_: unknown, { offset, velocity }: PanInfo) => {
      if (!torn) letGo(velocity.y, pulled(offset.x, offset.y));
    },
    /** A press without a drag, or a hand that was taken away by the browser. */
    drop: () => {
      setHeld(false);
      if (!torn && !loose.current && Math.abs(rotate.get()) < 0.2) rest(false);
    },
  };
}
