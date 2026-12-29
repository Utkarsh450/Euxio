import { motion } from 'motion/react';
import { ease } from '@/registry/core/motion';
import { burstDots } from './like-button.burst';
import { likeButtonStyles as styles } from './like-button.styles';

const dots = burstDots();

/** A ring and a few dots. Only for show, so it plays once and never holds anything up. */
export function LikeBurst() {
  return (
    <motion.span aria-hidden exit={{ opacity: 0 }} className={styles.burst}>
      <motion.span
        initial={{ scale: 0.3, opacity: 0.9 }}
        animate={{ scale: 1.25, opacity: 0 }}
        transition={{ duration: 0.5, ease: ease.arrive }}
        className={styles.ring}
      />
      {dots.map(({ x, y, color }) => (
        <motion.span
          key={`${x},${y}`}
          initial={{ x: 0, y: 0, scale: 0 }}
          animate={{ x, y, scale: [0, 1.2, 0] }}
          transition={{ duration: 0.65, delay: 0.05, ease: ease.arrive }}
          style={{ backgroundColor: color }}
          className={styles.dot}
        />
      ))}
    </motion.span>
  );
}
