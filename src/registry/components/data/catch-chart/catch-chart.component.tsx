import { AnimatePresence, motion } from 'motion/react';
import { useId, useMemo, useRef, useState } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { duration, ease, spring } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { createCatch } from './catch-chart.engine';
import { countsOf } from './catch-chart.layout';
import { catchChartStyles as styles } from './catch-chart.styles';
import type { CatchChartProps, CatchPoint } from './catch-chart.types';

const none: readonly CatchPoint[] = [];
const things = ['dot', 'dots'] as const;

/** A cloud of dots to ask questions. Loop some of them, and they sort themselves into columns. */
export function CatchChart({
  title,
  noun = things,
  points,
  views,
  xLabel,
  yLabel,
  formatX = String,
  formatY = String,
  onCatch,
  className,
  ...props
}: CatchChartProps) {
  const id = useId();
  const [caught, setCaught] = useState(none);
  const [view, setView] = useState(views[0]?.key ?? '');
  const plot = useRef<HTMLButtonElement>(null);
  const isCaught = caught.length > 0;

  const settings = useMemo(() => {
    function onLoop(found: readonly CatchPoint[]) {
      playSound('whoosh');
      setCaught(found);
      onCatch?.(found);
    }
    return { points, caught, view, noun, formatX, formatY, onLoop };
  }, [points, caught, view, noun, formatX, formatY, onCatch]);
  const { host, canvas, engine } = useCanvasEngine(createCatch, settings);

  function putBack() {
    playSound('pop');
    setCaught(none);
    onCatch?.(none);
    plot.current?.focus({ preventScroll: true });
  }

  const [most] = countsOf(caught, view);
  const share = Math.round((caught.length / Math.max(1, points.length)) * 100);
  const headline = `${caught.length} ${noun[caught.length === 1 ? 0 : 1]}, ${share < 1 ? 'under 1' : share}% of all`;
  const detail = most
    ? `Most are ${most[0]}: ${most[1]} of ${caught.length}`
    : `Draw a loop around ${noun[1]} to sort them`;
  return (
    <section aria-label={title} {...props} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <div className={styles.words}>
          <AnimatePresence initial={false}>
            <motion.div
              key={isCaught ? 'caught' : 'all'}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: duration.reveal, ease: ease.arrive }}
            >
              <p className={styles.title}>{isCaught ? headline : title}</p>
              <p className={styles.sub}>{detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        {isCaught && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: duration.reveal }}
            className={styles.tools}
          >
            {views.length > 1 && (
              <div role="radiogroup" aria-label="Sort by" className={styles.views}>
                {views.map(({ key, name }) => (
                  <label key={key} className={styles.view}>
                    {key === view && (
                      <motion.span
                        aria-hidden
                        layoutId={`${id}-view`}
                        transition={spring}
                        className={styles.viewOn}
                      />
                    )}
                    <input
                      type="radio"
                      name={id}
                      checked={key === view}
                      onChange={() => {
                        setView(key);
                        playSound('tick');
                      }}
                      className={styles.radio}
                    />
                    <span className="pointer-events-none relative">{name}</span>
                  </label>
                ))}
              </div>
            )}
            <button type="button" onClick={putBack} className={styles.back}>
              Put back
            </button>
          </motion.div>
        )}
      </div>
      <div ref={host} className={cn(styles.plot, !isCaught && styles.draws)}>
        <CanvasLayer canvas={canvas} className={styles.canvas} />
        <button
          ref={plot}
          type="button"
          aria-label={`${title}, ${points.length} ${noun[1]}`}
          aria-describedby={`${id}-how`}
          onKeyDown={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            if (event.key === 'Escape' && isCaught) putBack();
            else if (!engine.current?.press(event.key)) return;
            event.preventDefault();
          }}
          onBlur={() => engine.current?.leave()}
          className={styles.keys}
        >
          <span id={`${id}-how`} className="sr-only">
            Arrow keys move a frame, plus and minus change its size, and Enter catches what is in
            it. Escape puts everything back.
          </span>
        </button>
      </div>
      <div className={styles.foot}>
        <span>{isCaught ? '' : `Up: ${yLabel}`}</span>
        <span>{isCaught ? views.find(({ key }) => key === view)?.name : `Across: ${xLabel}`}</span>
      </div>
      <output className="sr-only">
        {isCaught &&
          `${headline}. ${countsOf(caught, view)
            .map(([name, count]) => `${name} ${count}`)
            .join(', ')}`}
      </output>
    </section>
  );
}
