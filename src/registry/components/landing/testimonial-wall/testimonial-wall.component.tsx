import { useState } from 'react';
import { cn } from '@/registry/core/utils';
import { WallColumn } from './testimonial-wall.column';
import { deal } from './testimonial-wall.columns';
import { useWall } from './testimonial-wall.hook';
import { testimonialWallStyles as styles } from './testimonial-wall.styles';
import type { TestimonialWallProps } from './testimonial-wall.types';

/** Neighbors never move at the same pace, so the wall never looks like one moving block. */
const paces = [1, 0.72, 0.86] as const;

/** Columns of kind words. With reduced motion it is a list you scroll yourself. */
export function TestimonialWall({
  testimonials,
  speed = 24,
  paused = false,
  className,
  'aria-label': label = 'What people say',
  ...props
}: TestimonialWallProps) {
  const { frame, columns, visible, still } = useWall();
  const [reading, setReading] = useState(false);
  const dealt = deal(testimonials, columns);
  return (
    <section
      {...props}
      ref={frame}
      aria-label={label}
      {...(still && { tabIndex: 0 })}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // A finger never leaves again, so it must not stop the wall for good.
        if (event.pointerType !== 'touch') setReading(true);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        setReading(false);
      }}
      className={cn(styles.root, still && styles.still, className)}
    >
      <div
        style={{ gridTemplateColumns: `repeat(${dealt.length}, minmax(0, 1fr))` }}
        className={styles.columns}
      >
        {dealt.map((items, column) => (
          <WallColumn
            // oxlint-disable-next-line react/no-array-index-key -- a column has no other name
            key={column}
            items={items}
            speed={speed * (paces[column % paces.length] ?? 1)}
            up={column % 2 === 0}
            runs={visible && !reading && !paused}
            still={still}
          />
        ))}
      </div>
    </section>
  );
}
