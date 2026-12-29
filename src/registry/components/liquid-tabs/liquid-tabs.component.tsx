import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { useLiquidTabs } from './liquid-tabs.hook';
import { LiquidTabItem } from './liquid-tabs.item';
import { HEIGHT, widthOf } from './liquid-tabs.shape';
import { liquidTabsStyles as styles } from './liquid-tabs.styles';
import type { LiquidTabsProps } from './liquid-tabs.types';

export function LiquidTabs({
  tabs,
  value,
  onValueChange,
  label,
  className,
  ...props
}: LiquidTabsProps) {
  const group = useId();
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === value),
  );
  const choose = (next: number) => {
    const tab = tabs[next];
    if (tab) onValueChange(tab.id);
  };
  const { x, path, stretch, shown, grab, move, letGo } = useLiquidTabs(index, tabs.length, choose);
  const width = widthOf(tabs.length);

  return (
    <div {...props} className={cn(styles.root, className)}>
      {/* Real radio buttons: one tab stop, and the arrow keys work without extra code. */}
      <fieldset aria-label={label} style={{ width }} className={styles.body}>
        <svg
          aria-hidden
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className={styles.bar}
        >
          <motion.path d={path} className={styles.outline} />
        </svg>
        <motion.div
          aria-hidden
          data-bead=""
          style={{
            x,
            scaleX: stretch,
            backgroundColor: tabs[shown]?.color ?? 'var(--primary)',
          }}
          onPointerDown={grab}
          onPointerMove={move}
          onPointerUp={() => letGo(true)}
          onPointerCancel={() => letGo(false)}
          className={styles.bead}
        >
          <span className={styles.shine} />
        </motion.div>
        <div className={styles.tabs}>
          {tabs.map((tab, place) => (
            <LiquidTabItem
              key={tab.id}
              tab={tab}
              index={place}
              group={group}
              checked={place === index}
              x={x}
              onChoose={() => choose(place)}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}
