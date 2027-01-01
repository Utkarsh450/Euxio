import { motion, useTransform, type MotionValue } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { nearness, RISE } from './liquid-tabs.shape';
import { liquidTabsStyles as styles } from './liquid-tabs.styles';
import type { LiquidTab } from './liquid-tabs.types';
import { playSound } from '@/registry/core/sound';

interface LiquidTabItemProps {
  tab: LiquidTab;
  index: number;
  group: string;
  checked: boolean;
  /** Where the bead is. */
  x: MotionValue<number>;
  onChoose: () => void;
}

/** The icon rises into the bead as the bead comes closer. */
export function LiquidTabItem({ tab, index, group, checked, x, onChoose }: LiquidTabItemProps) {
  const near = useTransform(x, (now) => nearness(now, index));
  // One icon at a time: the gray one is gone before the one on the bead appears.
  const resting = useTransform(near, [0, 0.5], [1, 0]);
  const raised = useTransform(near, [0.5, 1], [0, 1]);
  const y = useTransform(near, (now) => now * -RISE);
  const nameY = useTransform(near, (now) => (1 - now) * 6);

  return (
    <label className={styles.tab}>
      <input
        type="radio"
        name={group}
        checked={checked}
        onChange={() => {
          playSound('tick');
          onChoose();
        }}
        aria-label={tab.label}
        className="sr-only"
      />
      <span aria-hidden className={styles.focus} />
      <motion.span
        aria-hidden
        style={{ y, opacity: resting }}
        className={cn(styles.icon, styles.resting)}
      >
        {tab.icon}
      </motion.span>
      <motion.span
        aria-hidden
        style={{ y, opacity: raised }}
        className={cn(styles.icon, styles.raised, tab.color ? styles.onColor : styles.onPrimary)}
      >
        {tab.icon}
      </motion.span>
      <motion.span aria-hidden style={{ y: nameY, opacity: near }} className={styles.name}>
        {tab.label}
      </motion.span>
    </label>
  );
}
