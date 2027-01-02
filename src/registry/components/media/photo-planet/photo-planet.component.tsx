import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { duration, ease } from '@/registry/core/motion';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createPlanet } from './photo-planet.engine';
import { photoPlanetStyles as styles } from './photo-planet.styles';
import type { PhotoPlanetProps } from './photo-planet.types';

/** A small planet with your pictures on it. Each one can be taken off, looked at, and put back. */
export function PhotoPlanet({
  pictures,
  speed = 1,
  onPick,
  label = 'Pictures',
  className,
  ...props
}: PhotoPlanetProps) {
  const host = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  function pick(index: number | null) {
    setPicked(index);
    onPick?.(index);
  }
  useStage(host, createPlanet, { pictures, speed, picked, onPress: pick });
  const putBack = useEffectEvent(() => pick(null));
  useEffect(() => {
    if (picked === null) return undefined;
    const leave = (event: KeyboardEvent) => {
      if (event.key === 'Escape') putBack();
    };
    document.addEventListener('keydown', leave);
    return () => document.removeEventListener('keydown', leave);
  }, [picked]);
  const picture = picked === null ? null : pictures[picked];
  const by = (step: number) =>
    pick(((picked ?? (step > 0 ? -1 : 0)) + step + pictures.length) % pictures.length);

  return (
    <section aria-label={label} {...props} className={cn(styles.root, className)}>
      <div ref={host} aria-hidden className={styles.stage} />
      <div className={styles.bar}>
        <button
          type="button"
          aria-label="Previous picture"
          onClick={() => by(-1)}
          className={styles.button}
        >
          <ChevronLeft aria-hidden />
        </button>
        <AnimatePresence initial={false} mode="popLayout">
          {picture && (
            <motion.span
              key={picked}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: duration.reveal, ease: ease.arrive }}
              className={styles.title}
            >
              {picture.title ?? picture.alt}
            </motion.span>
          )}
        </AnimatePresence>
        {picture && (
          <button
            type="button"
            aria-label="Put it back"
            onClick={() => pick(null)}
            className={styles.button}
          >
            <X aria-hidden />
          </button>
        )}
        <button
          type="button"
          aria-label="Next picture"
          onClick={() => by(1)}
          className={styles.button}
        >
          <ChevronRight aria-hidden />
        </button>
      </div>
      <output className="sr-only">{picture?.alt}</output>
    </section>
  );
}
