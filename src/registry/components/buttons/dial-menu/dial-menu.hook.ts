import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { closest, landOn, topOf, turnTo } from './dial-menu.turn';

/** From the middle of the wheel to the pointer. */
const angleOf = (event: PointerEvent<HTMLElement>) => {
  const box = event.currentTarget.getBoundingClientRect();
  return (
    (Math.atan2(
      event.clientY - box.top - box.height / 2,
      event.clientX - box.left - box.width / 2,
    ) *
      180) /
    Math.PI
  );
};

/** The wheel: how far it is turned, who is at the top, and the hand on it. */
export function useDial(count: number, onTop: (index: number) => void) {
  const turn = useMotionValue(0);
  const still = useReducedMotion() ?? false;
  const [top, setTop] = useState(0);
  const moving = useRef<{ stop: () => void } | null>(null);
  const hand = useRef<{ angle: number; speed: number; time: number; went: number } | null>(null);
  /** A drag ends in a click, which must not choose anything. */
  const wasDragged = useRef(false);

  useMotionValueEvent(turn, 'change', (now) => {
    const next = topOf(now, count);
    if (next === top) return;
    setTop(next);
    playSound('tick', next % 5);
    onTop(next);
  });
  useEffect(() => () => moving.current?.stop(), []);

  function goTo(angle: number, speed = 0) {
    moving.current?.stop();
    moving.current = animate(
      turn,
      angle,
      still
        ? { duration: 0 }
        : { type: 'spring', stiffness: 170, damping: 19, velocity: speed, restDelta: 0.05 },
    );
  }
  function letGo() {
    const held = hand.current;
    hand.current = null;
    if (held && wasDragged.current) goTo(landOn(turn.get(), held.speed, count), held.speed);
  }

  return {
    turn,
    top,
    wasDragged: () => wasDragged.current,
    choose: (index: number) => goTo(turnTo(index, count, turn.get())),
    wheel: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.button !== 0) return;
        moving.current?.stop();
        wasDragged.current = false;
        hand.current = { angle: angleOf(event), speed: 0, time: event.timeStamp, went: 0 };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const held = hand.current;
        if (!held) return;
        const angle = closest(angleOf(event), held.angle);
        const by = angle - held.angle;
        held.went += Math.abs(by);
        if (!wasDragged.current) {
          if (held.went < 4) return;
          wasDragged.current = true;
          capturePointer(event.currentTarget, event.pointerId);
        }
        const seconds = Math.max(0.004, (event.timeStamp - held.time) / 1000);
        held.speed = held.speed * 0.6 + (by / seconds) * 0.4;
        held.time = event.timeStamp;
        held.angle = angle;
        turn.set(turn.get() + by);
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
    },
  };
}
