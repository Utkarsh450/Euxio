import { useMemo } from 'react';
import { useCanvasEngine } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { createGlobe } from './living-globe.engine';
import { livingGlobeStyles as styles } from './living-globe.styles';
import type { GlobePlace, LivingGlobeProps } from './living-globe.types';

const nowhere: readonly GlobePlace[] = [];

/** The earth as it is right now: day on one side, and lights on the other. Drag it, or choose a place. */
export function LivingGlobe({
  label,
  places = nowhere,
  time,
  speed = 0.6,
  lights = '#ffb03a',
  onSelect,
  className,
  ...props
}: LivingGlobeProps) {
  const settings = useMemo(() => ({ places, time, speed, lights }), [places, time, speed, lights]);
  const { host, canvas, engine } = useCanvasEngine(createGlobe, settings);
  return (
    <section {...props} aria-label={label} className={cn(styles.root, className)}>
      <div ref={host} aria-hidden className={styles.layer}>
        <canvas ref={canvas} className={styles.canvas} />
      </div>
      {places.length > 0 && (
        <ul className={styles.list}>
          {places.map(({ id, label: name, note }) => (
            <li key={id} data-place="" className={styles.place}>
              <span aria-hidden className={styles.mark} />
              <button
                type="button"
                onPointerEnter={() => engine.current?.read(true)}
                onPointerLeave={() => engine.current?.read(false)}
                onFocus={(event) => {
                  if (!event.currentTarget.matches(':focus-visible')) return;
                  engine.current?.read(true);
                  engine.current?.face(id);
                }}
                onBlur={() => engine.current?.read(false)}
                onClick={() => {
                  playSound('whoosh');
                  engine.current?.face(id);
                  onSelect?.(id);
                }}
                className={styles.button}
              >
                {name} {note && <span className={styles.note}>{note}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
