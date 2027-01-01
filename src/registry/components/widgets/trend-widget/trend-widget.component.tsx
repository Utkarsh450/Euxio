import { MoveRight } from 'lucide-react';
import { motion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { accentOf, linePath, Widget } from '@/registry/core/widget';
import { trendOf } from './trend-widget.logic';
import { trendWidgetStyles as styles } from './trend-widget.styles';
import type { TrendWidgetProps } from './trend-widget.types';

const turns = { up: -45, flat: 0, down: 45 } as const;
const accents = { up: 'lime', flat: 'blue', down: 'red' } as const;

export function TrendWidget({
  label,
  period,
  history,
  tone = 'graphite',
  className,
  ...props
}: TrendWidgetProps) {
  const { now, words, way } = trendOf(history);
  return (
    <Widget {...props} tone={tone} aria-label={label} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <div>
          <p className={styles.label}>{label}</p>
          <p className={styles.quiet}>{period}</p>
        </div>
        <motion.span
          aria-hidden
          data-way={way}
          initial={false}
          animate={{ rotate: turns[way] }}
          style={{ color: accentOf(accents[way]) }}
        >
          <MoveRight className={styles.arrow} />
        </motion.span>
      </div>
      <div
        style={{ color: accentOf(accents[way]) }}
        className="flex min-h-0 grow flex-col transition-colors duration-300"
      >
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.chart}>
          <motion.path
            initial={false}
            animate={{ d: linePath(history) }}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            className={styles.line}
          />
        </svg>
        <p className={styles.value}>
          <RollingNumber value={Math.round(now)} />%
        </p>
      </div>
      <p className={styles.quiet}>{words}</p>
    </Widget>
  );
}
