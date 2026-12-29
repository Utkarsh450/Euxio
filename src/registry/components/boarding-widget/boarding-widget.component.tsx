import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { springy } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { toneClass, Widget } from '@/registry/core/widget';
import { barsOf } from './boarding-widget.logic';
import { boardingWidgetStyles as styles, holes } from './boarding-widget.styles';
import type { BoardingWidgetProps } from './boarding-widget.types';

/** Press it to turn it over. */
export function BoardingWidget({
  gate,
  seat,
  passenger,
  note,
  code,
  tone = 'paper',
  className,
  ...props
}: BoardingWidgetProps) {
  const [turned, setTurned] = useState(false);
  const side = cn(toneClass[tone], styles.side);
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label="Boarding pass"
      className={cn(styles.root, className)}
    >
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the side you see is the label */}
      <button
        type="button"
        aria-pressed={turned}
        onClick={() => setTurned(!turned)}
        className={styles.button}
      >
        <motion.span
          data-card=""
          initial={false}
          animate={{ rotateY: turned ? 180 : 0 }}
          transition={springy}
          className={styles.card}
        >
          <span aria-hidden={turned} className={side}>
            {holes.map((place) => (
              <span key={place} aria-hidden className={cn(styles.hole, place)} />
            ))}
            <ArrowUpRight aria-hidden className={styles.arrow} />
            <span className={styles.gate}>{gate}</span>
            <span className={styles.title}>Boarding</span>
            <span className={styles.quiet}>{note}</span>
          </span>
          <span aria-hidden={!turned} className={cn(side, styles.back)}>
            <span className={styles.quiet}>Seat</span>
            <span className={styles.gate}>{seat}</span>
            <span aria-hidden className={styles.bars}>
              {barsOf(code).map((width, index) => (
                // oxlint-disable-next-line react/no-array-index-key -- the bars never move
                <span key={index} style={{ width }} className={styles.bar} />
              ))}
            </span>
            <span className={cn(styles.quiet, 'mt-1.5 truncate')}>{passenger}</span>
          </span>
        </motion.span>
      </button>
    </Widget>
  );
}
