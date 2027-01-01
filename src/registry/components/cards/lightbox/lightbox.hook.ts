import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { fitOn, meaningOf, type Frame } from './lightbox.fit';

const grow = { type: 'spring', bounce: 0.12, visualDuration: 0.38 } as const;
const shrink = { type: 'spring', bounce: 0, visualDuration: 0.3 } as const;

/** Moves one frame between a thumbnail and the middle of the screen. It can turn around at any moment. */
export function useLightbox(row: RefObject<HTMLUListElement | null>, count: number) {
  const still = useReducedMotion() ?? false;
  const dialog = useRef<HTMLDialogElement>(null);
  const [wanted, setIndex] = useState<number | null>(null);
  // The row can become shorter while a photo is on show.
  const index = wanted === null || count === 0 ? null : Math.min(wanted, count - 1);
  const [closing, setClosing] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(1);
  const height = useMotionValue(1);
  /** 0 is a thumbnail, 1 is large. */
  const open = useMotionValue(0);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const drag = useRef<{ x: number; y: number; time: number; moved: boolean } | null>(null);
  const running = useRef<{ stop: () => void }[]>([]);

  const thumbAt = (place: number) =>
    row.current?.querySelectorAll<HTMLImageElement>('[data-thumb]')[place];
  const ratioOf = (place: number) => {
    const thumb = thumbAt(place);
    return thumb?.naturalHeight ? thumb.naturalWidth / thumb.naturalHeight : 4 / 3;
  };
  const largeAt = (place: number) =>
    fitOn({ width: window.innerWidth, height: window.innerHeight }, ratioOf(place));
  const stop = () => running.current.forEach((one) => one.stop());

  function moveTo(frame: Frame, goal: 0 | 1, done?: () => void) {
    stop();
    const how = still ? { duration: 0 } : goal ? grow : shrink;
    running.current = [
      animate(x, frame.x, how),
      animate(y, frame.y, how),
      animate(width, frame.width, how),
      animate(height, frame.height, how),
      animate(dragX, 0, how),
      animate(dragY, 0, how),
      animate(open, goal, { ...how, ...(done ? { onComplete: done } : {}) }),
    ];
  }

  function show(place: number) {
    const from = thumbAt(place)?.getBoundingClientRect();
    if (from && index === null) {
      x.jump(from.x);
      y.jump(from.y);
      width.jump(from.width);
      height.jump(from.height);
    }
    setIndex(place);
    setClosing(false);
    if (!dialog.current?.open) dialog.current?.showModal();
    moveTo(largeAt(place), 1);
  }

  function close() {
    if (index === null) return;
    setClosing(true);
    const to = thumbAt(index)?.getBoundingClientRect();
    const end = () => {
      dialog.current?.close();
      setIndex(null);
      setClosing(false);
      // The dialog gives the focus to the first thumbnail that was used. This is the one on show.
      thumbAt(index)?.closest('button')?.focus({ preventScroll: true });
    };
    moveTo(to ?? largeAt(index), 0, end);
  }

  const step = (by: number) => {
    if (index === null || closing || count < 2) return;
    const next = (index + by + count) % count;
    setIndex(next);
    moveTo(largeAt(next), 1);
  };

  useEffect(() => {
    if (index === null || closing) return undefined;
    const refit = () => moveTo(largeAt(index), 1);
    window.addEventListener('resize', refit);
    return () => window.removeEventListener('resize', refit);
  });
  useEffect(() => () => running.current.forEach((one) => one.stop()), []);

  const pulled = useTransform(() => Math.min(1, Math.hypot(dragY.get(), dragX.get() * 0.3) / 420));
  return {
    dialog,
    index,
    closing,
    show,
    close,
    step,
    frame: {
      x: useTransform(() => x.get() + dragX.get()),
      y: useTransform(() => y.get() + dragY.get()),
      width,
      height,
      scale: useTransform(pulled, (now) => 1 - now * 0.3),
      borderRadius: useTransform(open, [0, 1], [14, 10]),
    },
    shade: useTransform(() => Math.max(0, open.get() * (1 - pulled.get() * 1.4))),
    grip: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || closing) return;
        capturePointer(event.currentTarget, event.pointerId);
        drag.current = {
          x: event.clientX - dragX.get(),
          y: event.clientY - dragY.get(),
          time: event.timeStamp,
          moved: false,
        };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (!drag.current) return;
        dragX.set(event.clientX - drag.current.x);
        dragY.set(event.clientY - drag.current.y);
      },
      onPointerUp: () => {
        if (!drag.current || index === null) return;
        drag.current = null;
        const moved = { x: dragX.get(), y: dragY.get() };
        const meaning = meaningOf(moved, { x: dragX.getVelocity(), y: dragY.getVelocity() });
        if (meaning === 'close') close();
        else if (meaning === 'stay' || count < 2) moveTo(largeAt(index), 1);
        else step(meaning === 'next' ? 1 : -1);
      },
      onPointerCancel: () => {
        drag.current = null;
        if (index !== null) moveTo(largeAt(index), 1);
      },
    },
  };
}
