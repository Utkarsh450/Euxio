import { ChevronsLeftRight } from 'lucide-react';
import { motion, useMotionTemplate, useTransform } from 'motion/react';
import { useRef } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { cn } from '@/registry/core/utils';
import { useDivider } from './image-compare.hook';
import { imageCompareStyles as styles } from './image-compare.styles';
import type { ImageCompareProps } from './image-compare.types';

const steps: Partial<Record<string, number>> = {
  ArrowLeft: -5,
  ArrowDown: -5,
  ArrowRight: 5,
  ArrowUp: 5,
  PageDown: -20,
  PageUp: 20,
  Home: -100,
  End: 100,
};

/** Drag the divider, or click anywhere, to compare two pictures. */
export function ImageCompare({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  showLabels = true,
  defaultPosition = 50,
  className,
  ...props
}: ImageCompareProps) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const divider = useDivider(root, defaultPosition);
  const { position, value } = divider;
  const hidden = useTransform(position, (now) => 100 - now);
  const clipPath = useMotionTemplate`inset(0 ${hidden}% 0 0)`;
  const left = useMotionTemplate`${position}%`;
  // A label leaves before the divider runs over it.
  const beforeOpacity = useTransform(position, [18, 32], [0, 1]);
  const afterOpacity = useTransform(position, [68, 82], [1, 0]);

  return (
    <div
      {...props}
      ref={root}
      className={cn(styles.root, className)}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        input.current?.focus({ preventScroll: true });
        capturePointer(event.currentTarget, event.pointerId);
        divider.grab(event.clientX);
      }}
      onPointerMove={(event) => divider.move(event.clientX)}
      onPointerUp={divider.letGo}
      onPointerCancel={divider.letGo}
    >
      <input
        ref={input}
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        aria-valuetext={`${value}% ${beforeLabel}`}
        onChange={(event) => divider.glide(event.target.valueAsNumber)}
        onKeyDown={(event) => {
          const by = steps[event.key];
          if (by === undefined) return;
          event.preventDefault();
          divider.nudge(by);
        }}
        className="sr-only"
      />
      <div className={styles.after}>{after}</div>
      <motion.div style={{ clipPath }} className={styles.before}>
        {before}
      </motion.div>
      {showLabels && (
        <>
          <motion.span
            aria-hidden
            style={{ opacity: beforeOpacity }}
            className={cn(styles.label, 'left-3')}
          >
            {beforeLabel}
          </motion.span>
          <motion.span
            aria-hidden
            style={{ opacity: afterOpacity }}
            className={cn(styles.label, 'right-3')}
          >
            {afterLabel}
          </motion.span>
        </>
      )}
      <motion.div aria-hidden style={{ left }} className={styles.divider}>
        <span className={styles.handle}>
          <ChevronsLeftRight className={styles.icon} />
        </span>
      </motion.div>
    </div>
  );
}
