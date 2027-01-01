import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { useSlide } from './slide-to-confirm.hook';
import { HANDLE } from './slide-to-confirm.progress';
import { slideToConfirmStyles as styles } from './slide-to-confirm.styles';
import type { SlideToConfirmProps } from './slide-to-confirm.types';

function keepPointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // The pointer is already gone.
  }
}

/** For actions that should never happen by accident, such as paying or deleting. */
export function SlideToConfirm({
  onConfirm,
  label = 'Slide to confirm',
  pendingLabel = 'Working',
  successLabel = 'Confirmed',
  resetAfter,
  disabled = false,
  className,
  ...props
}: SlideToConfirmProps) {
  const track = useRef<HTMLDivElement>(null);
  const slide = useSlide({ track, onConfirm, resetAfter, disabled });
  const { status, error, ready, progress, value } = slide;
  const width = useTransform(
    progress,
    (now) => `calc(${HANDLE}px + (100% - ${HANDLE}px) * ${now})`,
  );
  const labelOpacity = useTransform(progress, [0, 0.5], [1, 0]);
  const finished = status === 'pending' || status === 'success';
  const result = status === 'success' ? successLabel : pendingLabel;

  return (
    <div {...props} className={cn(styles.root, className)}>
      <div className={cn(styles.track, disabled && styles.disabled)}>
        {/* A real slider, so keys and screen readers work without extra code. */}
        <input
          type="range"
          min={0}
          max={100}
          step={10}
          value={value}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={finished ? result : `${value}%`}
          onChange={(event) => slide.step(event.target.valueAsNumber)}
          onBlur={slide.leave}
          className="sr-only"
        />
        <div ref={track} className={styles.inner}>
          <motion.span aria-hidden style={{ opacity: labelOpacity }} className={styles.label}>
            {label}
          </motion.span>
          <motion.div
            data-slide-handle=""
            style={{ width }}
            className={cn(
              styles.fill,
              ready && styles.grab,
              status === 'success' && styles.success,
            )}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              keepPointer(event.currentTarget, event.pointerId);
              slide.grab(event.clientX);
            }}
            onPointerMove={(event) => slide.move(event.clientX)}
            onPointerUp={() => slide.letGo()}
            onPointerCancel={() => slide.letGo(true)}
          >
            {finished ? (
              <span aria-hidden className={styles.result}>
                {status === 'success' ? (
                  <Check className={styles.icon} />
                ) : (
                  <LoaderCircle className={styles.spinner} />
                )}
                {result}
              </span>
            ) : (
              <span className={styles.handle}>
                <ArrowRight aria-hidden className={styles.icon} />
              </span>
            )}
          </motion.div>
        </div>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <output className="sr-only">{finished ? result : ''}</output>
    </div>
  );
}
