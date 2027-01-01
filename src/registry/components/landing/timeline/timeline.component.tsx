import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { cn } from '@/registry/core/utils';
import { useTimeline } from './timeline.hook';
import { timelineStyles as styles } from './timeline.styles';
import type { TimelineProps } from './timeline.types';

/** Steps along a line. It follows the scroll, and each step lights up when the line gets there. */
export function Timeline({
  items,
  reach = 0.6,
  color = 'var(--primary)',
  container,
  className,
  style,
  ...props
}: TimelineProps) {
  const { root, line, reached } = useTimeline(reach, container);
  return (
    <ol
      {...props}
      ref={root}
      style={{ '--line': color, ...style } as CSSProperties}
      className={cn(styles.root, className)}
    >
      <li aria-hidden role="presentation" className={styles.rail}>
        <motion.div style={{ scaleY: line, background: color }} className={styles.fill} />
      </li>
      {items.map(({ id, when, title, content }, index) => (
        <li
          key={id}
          data-reached={index < reached ? '' : undefined}
          className={`group/step ${styles.item}`}
        >
          <span aria-hidden data-dot="" className={styles.dot}>
            <span className={styles.core} />
          </span>
          <div>
            <p className={styles.when}>{when}</p>
            <h3 className={styles.title}>{title}</h3>
            {content && <div className={styles.content}>{content}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
