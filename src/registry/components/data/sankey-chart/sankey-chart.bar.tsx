import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import type { Bar } from './sankey-chart.layout';
import { sankeyChartStyles as styles } from './sankey-chart.styles';

interface SankeyBarProps {
  bar: Bar;
  side: 'left' | 'right';
  color?: string | undefined;
  detail: string;
  lit: boolean;
  pinned: boolean;
  onPoint: (on: boolean) => void;
  onPin: () => void;
}

/** A name with its colored bar. Both are one button. */
export function SankeyBar({
  bar,
  side,
  color,
  detail,
  lit,
  pinned,
  onPoint,
  onPin,
}: SankeyBarProps) {
  return (
    <motion.button
      type="button"
      data-bar={bar.id}
      initial={false}
      animate={{ top: `${bar.top}%`, height: `${bar.height}%` }}
      aria-pressed={pinned}
      onClick={onPin}
      onPointerEnter={() => onPoint(true)}
      onPointerLeave={() => onPoint(false)}
      onFocus={() => onPoint(true)}
      onBlur={() => onPoint(false)}
      className={cn(styles.bar, styles[side], !lit && styles.dim)}
    >
      <span className={styles.name}>
        <span className={styles.title}>{bar.label}</span>{' '}
        <span className={styles.detail}>{detail}</span>
      </span>
      <span
        aria-hidden
        style={color ? { backgroundColor: color } : undefined}
        className={cn(styles.block, !color && styles.neutral)}
      />
    </motion.button>
  );
}
