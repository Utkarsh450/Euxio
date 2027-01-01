import { StorefrontIcon } from '@phosphor-icons/react/dist/csr/Storefront';
import { motion } from 'motion/react';
import { useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { compact, Widget } from '@/registry/core/widget';
import { bestOf, heightsOf, totalOf } from './sales-bars.logic';
import { salesBarsStyles as styles } from './sales-bars.styles';
import type { SalesBarsProps } from './sales-bars.types';

const money = (value: number) => `$${value.toLocaleString('en-US')}`;

/** Point at an hour to read it. */
export function SalesBars({
  label,
  goal,
  hours,
  nowId,
  tone = 'ink',
  className,
  ...props
}: SalesBarsProps) {
  const [pointed, setPointed] = useState<string | null>(null);
  const heights = heightsOf(hours);
  const best = bestOf(hours);
  const hour = hours.find(({ id }) => id === pointed);
  return (
    <Widget {...props} tone={tone} aria-label={label} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <span aria-hidden className={styles.icon}>
          <StorefrontIcon weight="fill" className="size-6" />
        </span>
        <div className={styles.words}>
          <p className={styles.quiet}>{hour ? `At ${hour.label}` : label}</p>
          <RollingNumber
            value={hour?.value ?? totalOf(hours)}
            format={money}
            className={styles.total}
          />
        </div>
        <p className={styles.goal}>
          <span className={styles.quiet}>Goal</span>
          <br />${compact(goal)}
        </p>
      </div>
      <ul className={styles.bars} onPointerLeave={() => setPointed(null)}>
        {hours.map(({ id, label: name, value }, index) => (
          <li key={id} onPointerEnter={() => setPointed(id)} className={styles.hour}>
            <span className={styles.track}>
              <motion.span
                aria-hidden
                data-bar={id}
                initial={false}
                animate={{ scaleY: heights[index] ?? 0 }}
                className={cn(
                  styles.bar,
                  (id === best || id === nowId) && styles.strong,
                  id === pointed && styles.pointed,
                )}
              />
            </span>
            <span className={styles.name}>{name}</span>
            <span className="sr-only">{money(value)}</span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}
