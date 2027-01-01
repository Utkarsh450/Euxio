import { X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useId, useRef, type RefObject } from 'react';
import { duration, instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useTourPosition } from './feature-tour.hook';
import { featureTourStyles as styles } from './feature-tour.styles';
import type { TourStep } from './feature-tour.types';

interface TourCardProps {
  root: RefObject<HTMLElement | null>;
  current: TourStep;
  index: number;
  count: number;
  finishLabel: string;
  onGo: (index: number) => void;
  onClose: () => void;
}

/** The card and the ring. There is only one of each, so nothing blinks between steps. */
export function TourCard({
  root,
  current,
  index,
  count,
  finishLabel,
  onGo,
  onClose,
}: TourCardProps) {
  const card = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const textId = useId();
  const { x, y, arrowX, arrowY, ringX, ringY, ringWidth, ringHeight } = useTourPosition(
    root,
    card,
    current.target,
  );
  const reducedMotion = useReducedMotion();
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const before = document.activeElement;
    const element = card.current;
    element?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      // Give the focus back, unless the person already went somewhere else.
      const lost =
        document.activeElement === document.body || element?.contains(document.activeElement);
      if (lost && before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, []);

  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1, pointerEvents: 'auto' },
    exit: { opacity: 0, pointerEvents: 'none' },
    transition: reducedMotion ? instant : { duration: duration.feedback },
  } as const;

  return (
    <>
      <motion.div
        {...fade}
        animate={{ opacity: 1 }}
        aria-hidden
        style={{ x: ringX, y: ringY, width: ringWidth, height: ringHeight }}
        className={styles.ring}
      />
      <motion.div
        {...fade}
        ref={card}
        role="dialog"
        aria-labelledby={titleId}
        aria-describedby={textId}
        tabIndex={-1}
        style={{ x, y }}
        className={styles.card}
      >
        <motion.span
          aria-hidden
          style={{ x: arrowX, y: arrowY, rotate: 45 }}
          className={styles.arrow}
        />
        <div aria-live="polite">
          <motion.div key={index} {...fade}>
            <p id={titleId} className={styles.title}>
              {current.title}
            </p>
            <p id={textId} className={styles.text}>
              {current.text}
            </p>
          </motion.div>
        </div>
        <div className={styles.footer}>
          <span className={styles.count}>
            {count > 1 && (
              <>
                {index + 1} of {count}
              </>
            )}
          </span>
          {index > 0 && (
            <button
              type="button"
              onClick={() => {
                // This button is gone on the first step.
                if (index === 1) card.current?.focus({ preventScroll: true });
                onGo(index - 1);
              }}
              className={cn(styles.button, styles.back)}
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => onGo(index + 1)}
            className={cn(styles.button, styles.next)}
          >
            {index === count - 1 ? finishLabel : 'Next'}
          </button>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className={styles.close}>
          <X aria-hidden className={styles.closeIcon} />
        </button>
      </motion.div>
    </>
  );
}
