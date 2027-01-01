import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

/**
 * Goes round by itself until someone uses the arrows. It waits while people read it, and stays put
 * for those who ask for less motion.
 */
export function useAnnouncements(count: number, every: number) {
  const still = useReducedMotion() ?? false;
  const [{ index, direction }, setPlace] = useState({ index: 0, direction: 1 });
  const [byHand, setByHand] = useState(false);
  const [reading, setReading] = useState({ pointer: false, focus: false });
  const runs = count > 1 && every > 0 && !byHand && !still;
  const waits = reading.pointer || reading.focus;

  const move = (by: 1 | -1) =>
    setPlace((now) => ({ index: (now.index + by + count) % count, direction: by }));

  useEffect(() => {
    if (!runs || waits) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) {
        setPlace((now) => ({ index: (now.index + 1) % count, direction: 1 }));
      }
    }, every * 1000);
    return () => clearInterval(timer);
  }, [runs, waits, every, count]);

  return {
    index: Math.min(index, Math.max(0, count - 1)),
    direction,
    still,
    runs,
    step: (by: 1 | -1) => {
      setByHand(true);
      move(by);
    },
    read: (part: 'pointer' | 'focus', value: boolean) =>
      setReading((now) => ({ ...now, [part]: value })),
  };
}
