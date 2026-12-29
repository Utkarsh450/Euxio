import { motion, useReducedMotion } from 'motion/react';
import { Children, isValidElement, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { useMarquee } from './marquee.hook';
import { marqueeStyles as styles } from './marquee.styles';
import type { MarqueeProps } from './marquee.types';

/** A row that goes round without an end. With reduced motion it is a row you scroll yourself. */
export function Marquee({
  children,
  speed = 40,
  direction = 'left',
  paused = false,
  className,
  'aria-label': label,
  ...props
}: MarqueeProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const still = useReducedMotion() ?? false;
  const stopped = paused || hovered || focused || still;
  const { frame, set, x, copies, show } = useMarquee(
    stopped ? 0 : speed * (direction === 'left' ? 1 : -1),
  );
  const items = Children.toArray(children).map((child, index) => (
    <li key={isValidElement(child) ? child.key : index}>{child}</li>
  ));

  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={frame}
      {...(still && { tabIndex: 0 })}
      className={cn(styles.root, still && styles.still, className)}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // A finger never leaves again, so it must not stop the row for good.
        if (event.pointerType !== 'touch') setHovered(true);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        setHovered(false);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        setFocused(true);
        if (event.target !== event.currentTarget) show(event.target);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        setFocused(false);
      }}
    >
      <motion.div style={{ x }} className={styles.row}>
        <ul ref={set} className={styles.set}>
          {items}
        </ul>
        {!still &&
          Array.from({ length: copies - 1 }, (_, copy) => (
            <ul key={copy} aria-hidden inert className={styles.set}>
              {items}
            </ul>
          ))}
      </motion.div>
    </div>
  );
}
