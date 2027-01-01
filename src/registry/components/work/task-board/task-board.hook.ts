import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { instant, spring } from '@/registry/core/motion';
import { placeIn, spotAt } from './task-board.measure';
import { sameSpot, spotOf, type Spot } from './task-board.moves';
import type { TaskColumn } from './task-board.types';
import { playSound } from '@/registry/core/sound';

interface Press {
  id: string;
  pointerId: number;
  /** Where the pointer went down. */
  startX: number;
  startY: number;
  /** From the corner of the card to the pointer. */
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}
export interface Drag {
  id: string;
  width: number;
  from: Spot;
  to: Spot;
  /** False once the card is let go and flies to its place. */
  held: boolean;
}

/** Pixels before a press becomes a drag, so clicks stay clicks. */
const THRESHOLD = 5;

/** Drags a copy of the card, exactly under the pointer, while the others make room. */
export function useBoardDrag(
  root: RefObject<HTMLElement | null>,
  columns: readonly TaskColumn[],
  onDrop: (id: string, to: Spot) => void,
) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [press, setPress] = useState<Press | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The click that follows a drag must not open the menu. */
  const moved = useRef(false);
  const reducedMotion = useReducedMotion();

  function start(event: ReactPointerEvent, card: HTMLElement, id: string) {
    if (event.button !== 0 || !event.isPrimary) return;
    const box = card.getBoundingClientRect();
    moved.current = false;
    setDrag(null);
    setPress({
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - box.x,
      offsetY: event.clientY - box.y,
      width: card.offsetWidth,
      height: card.offsetHeight,
    });
  }

  const move = useEffectEvent((event: PointerEvent, now: Press) => {
    if (event.pointerId !== now.pointerId || !root.current) return;
    const far = Math.hypot(event.clientX - now.startX, event.clientY - now.startY) >= THRESHOLD;
    if (!drag && !far) return;
    event.preventDefault();
    moved.current = true;
    const board = root.current.getBoundingClientRect();
    const left = event.clientX - board.x - now.offsetX;
    const top = event.clientY - board.y - now.offsetY;
    x.stop();
    y.stop();
    x.set(left);
    y.set(top);
    const middle = { x: left + now.width / 2, y: top + now.height / 2 };
    const from = drag?.from ?? spotOf(columns, now.id);
    const to = spotAt(root.current, now.id, middle);
    if (!from || !to) return;
    if (!drag || !sameSpot(drag.to, to)) {
      setDrag({ id: now.id, width: now.width, from, to, held: true });
    }
  });

  const finish = useEffectEvent((keep: boolean) => {
    setPress(null);
    if (!drag) return;
    const to = keep ? drag.to : drag.from;
    setDrag({ ...drag, to, held: false });
    if (sameSpot(to, drag.from)) return;
    playSound('drop');
    onDrop(drag.id, to);
  });

  useEffect(() => {
    if (!press) return undefined;
    const onMove = (event: PointerEvent) => move(event, press);
    const onUp = (event: PointerEvent) => {
      if (event.pointerId === press.pointerId) finish(event.type === 'pointerup');
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish(false);
    };
    // On the document, because the card itself moves to another list during the drag.
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      document.removeEventListener('keydown', onKey);
    };
  }, [press]);

  const landing = drag && !drag.held ? drag.id : null;
  useEffect(() => {
    if (landing === null || !root.current) return undefined;
    const slot = Array.from(root.current.querySelectorAll<HTMLElement>('[data-card]')).find(
      (card) => card.dataset['card'] === landing,
    );
    const place = slot ? placeIn(root.current, slot) : { x: x.get(), y: y.get() };
    const options = reducedMotion ? instant : spring;
    const flights = [animate(x, place.x, options), animate(y, place.y, options)];
    let current = true;
    void Promise.all(flights).then(() => {
      if (current) setDrag(null);
    });
    return () => {
      current = false;
      flights.forEach((flight) => flight.stop());
    };
  }, [landing, root, x, y, reducedMotion]);

  return { x, y, drag, start, wasDragged: () => moved.current };
}
