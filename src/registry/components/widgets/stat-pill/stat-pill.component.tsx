import { motion, useAnimate } from 'motion/react';
import { useEffect, useRef } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { accentOf, Widget } from '@/registry/core/widget';
import { isMilestone } from './stat-pill.logic';
import { statPillStyles as styles } from './stat-pill.styles';
import type { StatPillProps } from './stat-pill.types';

/** A number people glance at. The icon hops for round numbers. */
export function StatPill({
  icon,
  label,
  value,
  accent,
  format,
  tone = 'ink',
  className,
  ...props
}: StatPillProps) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const last = useRef(value);
  useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    if (!isMilestone(value) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    void animate(scope.current, { scale: [1, 1.4, 1], rotate: [0, -12, 0] }, { duration: 0.45 });
  }, [value, animate, scope]);
  return (
    <Widget
      {...props}
      tone={tone}
      shape="pill"
      aria-label={label}
      style={{ ...props.style }}
      className={cn(styles.root, className)}
    >
      <motion.span
        aria-hidden
        ref={scope}
        style={{ color: accentOf(accent) }}
        className={styles.icon}
      >
        {icon}
      </motion.span>
      <span style={{ color: accentOf(accent) }}>
        <RollingNumber value={value} {...(format && { format })} className={styles.value} />
      </span>
    </Widget>
  );
}
