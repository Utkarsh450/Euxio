import { motion, useMotionTemplate, useTransform, type MotionValue } from 'motion/react';
import type { CoverFlowItem } from './cover-flow.types';
import { coverPlace } from './cover-flow.place';
import { coverFlowStyles as styles } from './cover-flow.styles';

interface CoverProps {
  item: CoverFlowItem;
  index: number;
  position: MotionValue<number>;
  turn: number;
  isFront: boolean;
  onChoose: () => void;
}

export function Cover({ item, index, position, turn, isFront, onChoose }: CoverProps) {
  const place = useTransform(position, (now) => coverPlace(index - now, turn));
  const x = useTransform(place, (now) => now.x);
  const z = useTransform(place, (now) => now.z);
  const rotateY = useTransform(place, (now) => now.rotateY);
  const opacity = useTransform(place, (now) => now.opacity);
  const dim = useTransform(place, (now) => now.dim);
  const zIndex = useTransform(position, (now) => 100 - Math.round(Math.abs(index - now) * 10));
  const transform = useMotionTemplate`translateX(${x}%) translateZ(${z}px) rotateY(${rotateY}deg)`;
  return (
    <motion.button
      type="button"
      tabIndex={-1}
      aria-label={item.label}
      aria-current={isFront ? 'true' : undefined}
      onClick={onChoose}
      style={{ transform, opacity, zIndex }}
      className={styles.cover}
    >
      <span className={styles.picture}>{item.cover}</span>
      <motion.span aria-hidden style={{ opacity: dim }} className={styles.dim} />
    </motion.button>
  );
}
