import { motion, useTransform, type MotionValue } from 'motion/react';
import type { ReactNode } from 'react';
import { dropPlace } from './share-drops.melt';
import { shareDropsStyles as styles } from './share-drops.styles';

interface DropProps {
  progress: MotionValue<number>;
  index: number;
  count: number;
  color: string;
  children?: ReactNode;
}

/** Drawn twice: once to melt together with the picture, and once with the button on it. */
export function Drop({ progress, index, count, color, children }: DropProps) {
  const x = useTransform(() => dropPlace(progress.get(), index, count).x);
  const y = useTransform(() => dropPlace(progress.get(), index, count).y);
  const scale = useTransform(() => dropPlace(progress.get(), index, count).scale);
  const visibility = useTransform(() => (progress.get() > 0 ? 'visible' : 'hidden'));
  const Tag = children ? motion.li : motion.span;
  return (
    <Tag
      data-drop={children ? index : undefined}
      style={{ x, y, scale, visibility, backgroundColor: color }}
      className={styles.drop}
    >
      {children}
    </Tag>
  );
}
