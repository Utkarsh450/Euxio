import { useAnimationFrame, useMotionValue, useReducedMotion } from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { angleOf, nextSpeed, SPEED, timeAfterTurn, turnBetween } from './music-card.turn';
import type { MusicCardProps } from './music-card.types';

type Options = Pick<MusicCardProps, 'playing' | 'time' | 'duration' | 'onTimeChange'>;

interface Grip {
  /** Where the pointer was last, as an angle around the middle. */
  angle: number;
  turned: number;
  start: number;
}

function pointerAngle(event: PointerEvent<HTMLElement>): number {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  return angleOf(event.clientX - left - width / 2, event.clientY - top - height / 2);
}

/** Spins the record. A hand can hold it, turn it and let it go again. */
export function useRecord({ playing, time, duration, onTimeChange }: Options) {
  const rotate = useMotionValue(0);
  const speed = useRef(0);
  const grip = useRef<Grip | null>(null);
  /** How far the hand turned it since the last frame. */
  const pushed = useRef(0);
  const reducedMotion = useReducedMotion();
  const wanted = playing && !reducedMotion ? SPEED : 0;

  useAnimationFrame((_, delta) => {
    const seconds = Math.min(delta, 64) / 1000;
    if (grip.current) {
      // Keeps the speed of the hand, so it runs on when the hand lets go.
      if (seconds > 0) speed.current += (pushed.current / seconds - speed.current) * 0.35;
      pushed.current = 0;
      return;
    }
    if (reducedMotion) speed.current = 0;
    if (wanted === 0 && Math.abs(speed.current) < 0.5) return;
    speed.current = nextSpeed(speed.current, wanted, seconds);
    rotate.set(rotate.get() + speed.current * seconds);
  });

  function letGo() {
    grip.current = null;
  }

  return {
    rotate,
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || !playing) return;
        capturePointer(event.currentTarget, event.pointerId);
        speed.current = 0;
        pushed.current = 0;
        grip.current = { angle: pointerAngle(event), turned: 0, start: time };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const now = grip.current;
        if (!now) return;
        const angle = pointerAngle(event);
        const turn = turnBetween(now.angle, angle);
        now.angle = angle;
        now.turned += turn;
        pushed.current += turn;
        rotate.set(rotate.get() + turn);
        onTimeChange(timeAfterTurn(now.start, now.turned, duration));
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
    },
  };
}
