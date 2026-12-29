import { motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { useCardStack } from './card-stack.hook';
import { cardPlacement, depthOf, swipeStep, VISIBLE_CARDS } from './card-stack.layout';
import { HOVER_SPREAD, instant, stackSpring } from './card-stack.motion';
import { cardStackStyles as styles } from './card-stack.styles';
import type { CardStackProps } from './card-stack.types';

/** A 3D pile of cards. Click, swipe or use the arrow keys to move through it. */
export function CardStack({
  items,
  index,
  defaultIndex,
  onIndexChange,
  autoPlay,
  spread = 1,
  tilt = true,
  className,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: CardStackProps) {
  const count = items.length;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const { front, stackId, goTo } = useCardStack({
    index,
    defaultIndex,
    onIndexChange,
    count,
    autoPlay,
    paused: hovered || focused,
  });
  const dragged = useRef(false);
  const hintId = useId();
  const transition = useReducedMotion() ? instant : stackSpring;

  return (
    <div
      role="group"
      aria-label="Card stack"
      {...props}
      data-card-stack={stackId}
      className={cn(styles.root, className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovered(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        // Only for keyboards: a tap also moves focus, and would stop it for good.
        setFocused(event.target.matches(':focus-visible'));
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setFocused(false);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === 'ArrowRight') goTo(front + 1);
        else if (event.key === 'ArrowLeft') goTo(front - 1);
        else return;
        event.preventDefault();
      }}
    >
      <span id={hintId} hidden>
        Press Enter for the next card, or use the left and right arrow keys.
      </span>
      {items.map(({ id, label, content }, position) => {
        const depth = depthOf(position, front, count);
        const isFront = depth === 0;
        return (
          <motion.div
            key={id}
            className={styles.card}
            style={{ zIndex: count - depth, originX: 0, originY: 1 }}
            initial={false}
            animate={cardPlacement(depth, hovered ? spread * HOVER_SPREAD : spread, tilt)}
            transition={transition}
          >
            <motion.button
              type="button"
              aria-label={`${label}, ${position + 1} of ${count}`}
              aria-describedby={isFront ? hintId : undefined}
              aria-current={isFront ? 'true' : undefined}
              aria-hidden={depth < VISIBLE_CARDS ? undefined : true}
              tabIndex={isFront ? 0 : -1}
              className={styles.button}
              drag={isFront && count > 1 ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.6}
              onPointerDown={() => {
                dragged.current = false;
              }}
              onDragStart={() => {
                dragged.current = true;
              }}
              onDragEnd={(_, { offset, velocity }) => {
                goTo(front + swipeStep(offset.x, velocity.x));
              }}
              onClick={() => {
                // Letting go after a swipe also counts as a click, so skip that one.
                if (dragged.current) dragged.current = false;
                else goTo(isFront ? front + 1 : position);
              }}
            >
              <span className={styles.content}>{content}</span>
              <span aria-hidden className={cn(styles.label, !isFront && 'opacity-0')}>
                {label}
              </span>
            </motion.button>
          </motion.div>
        );
      })}
    </div>
  );
}
