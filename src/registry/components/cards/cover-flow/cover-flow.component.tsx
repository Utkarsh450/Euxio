import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { Cover } from './cover-flow.cover';
import { useCoverFlow } from './cover-flow.hook';
import { coverFlowStyles as styles } from './cover-flow.styles';
import type { CoverFlowProps } from './cover-flow.types';

const steps: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };

/** Covers in a row. Drag, flick, click one at the side, or use the arrow keys. */
export function CoverFlow({
  label,
  items,
  defaultIndex = 0,
  onIndexChange,
  turn = 48,
  className,
  ...props
}: CoverFlowProps) {
  const size = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const flow = useCoverFlow(items.length, defaultIndex, onIndexChange);
  const front = items[flow.index];
  const width = () => size.current?.offsetWidth || 1;

  return (
    <section
      {...props}
      aria-roledescription="carousel"
      aria-label={label}
      className={cn(styles.root, className)}
    >
      {items.map(({ id, glow }, index) => (
        <span
          key={id}
          aria-hidden
          data-shown={index === flow.index ? '' : undefined}
          style={{ background: glow }}
          className={styles.glow}
        />
      ))}
      <motion.div
        role="group"
        aria-label={`${front?.label ?? ''}, ${flow.index + 1} of ${items.length}`}
        tabIndex={0}
        onKeyDown={(event) => {
          const step = steps[event.key];
          if (!step) return;
          event.preventDefault();
          flow.goTo(flow.index + step);
        }}
        onPointerDown={flow.pan.onPointerDown}
        onPanStart={flow.pan.onPanStart}
        onPan={(_, info) => flow.pan.onPan(info, width())}
        onPanEnd={(_, info) => flow.pan.onPanEnd(info, width())}
        className={styles.stage}
      >
        <span ref={size} aria-hidden className={styles.size} />
        {items.map((item, index) => (
          <Cover
            key={item.id}
            item={item}
            index={index}
            position={flow.position}
            turn={turn}
            isFront={index === flow.index}
            onChoose={() => {
              if (!flow.wasDragged()) flow.goTo(index);
            }}
          />
        ))}
      </motion.div>
      <div aria-live="polite" className={styles.caption}>
        <AnimatePresence initial={false}>
          <motion.p
            key={front?.id}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            transition={reducedMotion ? instant : spring}
            className={styles.text}
          >
            <span className={styles.name}>{front?.label}</span>
            <span className={styles.detail}>{front?.detail}</span>
          </motion.p>
        </AnimatePresence>
      </div>
      <div className={styles.dots}>
        {items.map(({ id, label: name }, index) => (
          <button
            key={id}
            type="button"
            aria-label={`Show ${name}`}
            aria-current={index === flow.index ? 'true' : undefined}
            onClick={() => flow.goTo(index)}
            className={styles.dot}
          >
            <span className={styles.mark} />
          </button>
        ))}
      </div>
    </section>
  );
}
