import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { instant } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { formatCompact, usageShares } from './usage-meter.shares';
import { usageMeterStyles as styles } from './usage-meter.styles';
import type { UsageMeterProps } from './usage-meter.types';

const settle = { type: 'spring', bounce: 0, visualDuration: 0.5 } as const;

/** Shows what is using up a limit, and how much is left. */
export function UsageMeter({
  label,
  parts,
  total,
  format = formatCompact,
  action,
  className,
  ...props
}: UsageMeterProps) {
  const [pointed, setPointed] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const titleId = useId();
  const transition = useReducedMotion() ? instant : settle;
  const { used, left, shares, free } = usageShares(parts, total);
  const active = parts.find(({ id }) => id === (pointed ?? pinned));
  const colorOf = (index: number) => parts[index]?.color ?? `var(--chart-${(index % 5) + 1})`;

  return (
    <section {...props} aria-labelledby={titleId} className={cn(styles.root, className)}>
      <div className={styles.header}>
        <span id={titleId} className={styles.title}>
          {label}
        </span>
        {action}
      </div>
      <p className={styles.amount}>
        <RollingNumber value={active?.value ?? used} format={format} className={styles.number} />
        <span className={styles.unit}>{active?.label ?? `of ${format(total)}`}</span>
      </p>
      <div aria-hidden className={styles.bar} onPointerLeave={() => setPointed(null)}>
        {parts.map(({ id, value }, index) => (
          <motion.span
            key={id}
            data-part={id}
            initial={false}
            animate={{ flexGrow: shares[index] ?? 0 }}
            transition={transition}
            onPointerEnter={() => setPointed(id)}
            style={{ backgroundColor: colorOf(index) }}
            className={cn(
              styles.part,
              value <= 0 && styles.empty,
              active && active.id !== id && styles.dim,
            )}
          />
        ))}
        <motion.span
          initial={false}
          animate={{ flexGrow: free }}
          transition={transition}
          onPointerEnter={() => setPointed(null)}
          className={styles.free}
        />
      </div>
      {/* Leaving the group counts, not each gap, so the number does not flicker. */}
      <div className={styles.legend} onPointerLeave={() => setPointed(null)}>
        {parts.map(({ id, label: name, value }, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={pinned === id}
            aria-label={`${name}, ${format(value)}`}
            onClick={() => setPinned(pinned === id ? null : id)}
            onPointerEnter={() => setPointed(id)}
            className={styles.chip}
          >
            <span style={{ backgroundColor: colorOf(index) }} className={styles.dot} />
            {name}
          </button>
        ))}
      </div>
      <p className={cn(styles.note, left < 0 && styles.over)}>
        {left < 0 ? `${format(-left)} over the limit` : `${format(left)} left`}
      </p>
    </section>
  );
}
