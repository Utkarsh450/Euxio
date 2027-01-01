import { AnimatePresence, motion } from 'motion/react';
import { duration } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useSlowLoading } from './loading-card.hook';
import { lineWidths } from './loading-card.lines';
import { loadingCardStyles as styles } from './loading-card.styles';
import type { LoadingCardProps } from './loading-card.types';

const fade = { duration: duration.reveal };

/** A card that shows the shape of its content until the content is there. */
export function LoadingCard({
  loading,
  media = false,
  lines = 2,
  className,
  children,
  ...props
}: LoadingCardProps) {
  const isSlow = useSlowLoading(loading);

  return (
    <article {...props} aria-busy={loading} className={cn(styles.root, className)}>
      <motion.div
        inert={loading}
        initial={false}
        animate={{ opacity: loading ? 0 : 1 }}
        transition={fade}
        className={styles.layer}
      >
        {children}
      </motion.div>
      <AnimatePresence initial={false}>
        {loading && (
          <motion.div
            key="placeholder"
            aria-hidden
            data-placeholder
            initial={{ opacity: 0 }}
            animate={{ opacity: isSlow ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className={cn(styles.layer, 'pointer-events-none')}
          >
            <div className={styles.pulse}>
              {media && <div className={styles.media} />}
              <div className={styles.body}>
                <div className={styles.title} />
                {lineWidths(lines).map((width, at) => (
                  // oxlint-disable-next-line react/no-array-index-key -- the lines have no identity
                  <div key={at} className={styles.line} style={{ width: `${width}%` }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <output className="sr-only">{isSlow ? 'Loading' : ''}</output>
    </article>
  );
}
