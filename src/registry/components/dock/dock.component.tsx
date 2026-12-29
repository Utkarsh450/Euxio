import { useMotionValue, useReducedMotion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { DockIcon } from './dock.item';
import { restingPlace } from './dock.size';
import { dockStyles as styles } from './dock.styles';
import type { DockProps } from './dock.types';

/** A bar of icons that swell under the pointer. With touch or a keyboard they keep their size. */
export function Dock({ items, label = 'Dock', current, className, ...props }: DockProps) {
  const pointer = useMotionValue(Number.POSITIVE_INFINITY);
  const reducedMotion = useReducedMotion();

  return (
    <nav aria-label={label} {...props} className={cn(styles.root, className)}>
      <div
        onPointerMove={(event) => {
          if (reducedMotion || event.pointerType === 'touch') return;
          const { x, width } = event.currentTarget.getBoundingClientRect();
          pointer.set(event.clientX - x - width / 2);
        }}
        onPointerLeave={() => pointer.set(Number.POSITIVE_INFINITY)}
        className={styles.bar}
      >
        {items.map((item, index) => (
          <DockIcon
            key={item.id}
            item={item}
            isCurrent={item.id === current}
            pointer={pointer}
            place={restingPlace(index, items.length)}
          />
        ))}
      </div>
    </nav>
  );
}
