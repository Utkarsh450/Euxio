import { CircleCheck, CircleX, Info, LoaderCircle, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { duration as durations, ease, instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { toastDuration, type stackLayout } from './toast.layout';
import { toastStyles as styles } from './toast.styles';
import type { ToastMessage } from './toast.types';

const icons = { info: Info, success: CircleCheck, error: CircleX, loading: LoaderCircle };
const leave = { duration: durations.feedback, ease: ease.arrive } as const;
const SWIPE_DISTANCE = 80;
const SWIPE_SPEED = 500;

interface ToastCardProps {
  toast: ToastMessage;
  depth: number;
  place: ReturnType<typeof stackLayout>['places'][number];
  expanded: boolean;
  onHeight: (id: string, height: number) => void;
  onDismiss: (id: string) => void;
}

export function ToastCard({ toast, depth, place, expanded, onHeight, onDismiss }: ToastCardProps) {
  const { id, title, description, tone = 'info', action } = toast;
  const [exitX, setExitX] = useState(0);
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion ? instant : spring;
  const Icon = icons[tone];
  const duration = toastDuration(toast);

  const close = useEffectEvent(() => onDismiss(id));
  // Pointing at the stack or tabbing into it gives people the full time again.
  useEffect(() => {
    if (duration === null || expanded) return undefined;
    const timer = setTimeout(close, duration);
    return () => clearTimeout(timer);
  }, [duration, expanded]);

  const measure = useCallback(
    (body: HTMLDivElement | null) => {
      if (!body) return undefined;
      const observer = new ResizeObserver(() => onHeight(id, body.offsetHeight));
      observer.observe(body);
      return () => observer.disconnect();
    },
    [id, onHeight],
  );

  return (
    <motion.li
      className={cn(styles.item, !place.visible && styles.hidden)}
      style={{ zIndex: -depth }}
      inert={!place.visible}
      initial={{ y: 40, opacity: 0, scale: 0.96, height: place.height }}
      animate={{
        y: place.y,
        scale: place.scale,
        height: place.height,
        opacity: place.visible ? 1 : 0,
      }}
      exit={{
        opacity: 0,
        x: exitX,
        scale: exitX ? 1 : 0.94,
        // A spring would keep an unseen toast around for too long.
        transition: reducedMotion ? instant : leave,
      }}
      transition={transition}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.7}
      onDragEnd={(_, { offset, velocity }) => {
        if (Math.abs(offset.x) < SWIPE_DISTANCE && Math.abs(velocity.x) < SWIPE_SPEED) return;
        setExitX(offset.x < 0 ? -360 : 360);
        onDismiss(id);
      }}
    >
      <div ref={measure} className={cn(styles.body, depth > 0 && !expanded && styles.tucked)}>
        <Icon aria-hidden className={cn(styles.icon, styles.tone[tone])} />
        <div role={tone === 'error' ? 'alert' : 'status'} className={styles.text}>
          <p className={styles.title}>{title}</p>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {action && (
          <button
            type="button"
            onClick={() => {
              onDismiss(id);
              action.onClick();
            }}
            className={styles.action}
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          aria-label={`Close: ${title}`}
          onClick={() => onDismiss(id)}
          className={styles.close}
        >
          <X aria-hidden className={styles.closeIcon} />
        </button>
      </div>
    </motion.li>
  );
}
