import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { duration, ease } from '@/registry/core/motion';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createPictureWall } from './picture-wall.engine';
import { pictureWallStyles as styles } from './picture-wall.styles';
import type { PictureWallProps, WallShape } from './picture-wall.types';

/** Pictures on a wall of pieces. Each press sends a wave through it, and behind the wave is the next one. */
export function PictureWall({
  pictures,
  shape,
  defaultIndex = 0,
  onIndexChange,
  columns = 12,
  label = 'Pictures',
  className,
  ...props
}: PictureWallProps & { shape: WallShape }) {
  const host = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(defaultIndex);
  const settings = useMemo(
    () => ({ pictures, columns: Math.round(Math.max(3, Math.min(28, columns))), index, shape }),
    [pictures, columns, index, shape],
  );
  const wall = useStage(host, createPictureWall, settings);
  const picture = pictures[index];

  function go(by: number, where: MouseEvent | 'left' | 'right') {
    const next = (index + by + pictures.length) % pictures.length;
    wall.current?.aim(where);
    setIndex(next);
    onIndexChange?.(next);
  }
  return (
    <section aria-label={label} {...props} className={cn(styles.root, className)}>
      <button
        type="button"
        aria-label={`${picture?.alt ?? ''}. Show the next picture`}
        // A key has no place, so its wave comes from the right.
        onClick={(event) => go(1, event.detail > 0 ? event.nativeEvent : 'right')}
        className={styles.wall}
      >
        <span ref={host} className="absolute inset-0 block" />
      </button>
      <div className={styles.foot}>
        <span className={styles.title}>
          <AnimatePresence initial={false}>
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: duration.reveal, ease: ease.arrive }}
            >
              {picture?.title ?? picture?.alt}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className={styles.count}>
          {index + 1} / {pictures.length}
        </span>
        <span className="flex gap-1.5">
          <button
            type="button"
            aria-label="Previous picture"
            onClick={() => go(-1, 'left')}
            className={styles.button}
          >
            <ChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next picture"
            onClick={() => go(1, 'right')}
            className={styles.button}
          >
            <ChevronRight aria-hidden />
          </button>
        </span>
      </div>
      <output className="sr-only">{picture?.alt}</output>
    </section>
  );
}
