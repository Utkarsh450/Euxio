import { motion, useSpring, useTransform, type MotionValue } from 'motion/react';
import type { ReactNode } from 'react';
import { sizeAt } from './dock.size';
import { dockStyles as styles } from './dock.styles';
import type { DockItem } from './dock.types';
import { playSound } from '@/registry/core/sound';

const quick = { stiffness: 420, damping: 32, mass: 0.35 } as const;

interface DockIconProps {
  item: DockItem;
  isCurrent: boolean;
  /** From the middle of the dock. Infinity while the pointer is away. */
  pointer: MotionValue<number>;
  /** Where the icon is at rest. Measuring the moving icon would make it tremble. */
  place: number;
}

export function DockIcon({ item, isCurrent, pointer, place }: DockIconProps) {
  const size = useSpring(
    useTransform(pointer, (x) => sizeAt(x - place)),
    quick,
  );
  const shared = {
    'aria-label': item.label,
    'aria-current': isCurrent ? ('page' as const) : undefined,
    style: { width: size, height: size },
    className: styles.item,
  };
  const content: ReactNode = (
    <>
      <span aria-hidden className={styles.icon}>
        {item.icon}
      </span>
      <span aria-hidden className={styles.label}>
        {item.label}
      </span>
      {isCurrent && <span aria-hidden className={styles.dot} />}
    </>
  );
  return 'href' in item ? (
    <motion.a {...shared} href={item.href}>
      {content}
    </motion.a>
  ) : (
    <motion.button
      {...shared}
      type="button"
      onClick={() => {
        playSound('tick');
        item.onSelect();
      }}
    >
      {content}
    </motion.button>
  );
}
