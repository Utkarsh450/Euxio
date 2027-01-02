import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createNav, inkOf } from './living-nav.engine';
import { livingNavStyles as styles } from './living-nav.styles';
import type { LivingNavProps } from './living-nav.types';

const inkStyle = (color: string): CSSProperties & Record<'--ink', string> => ({ '--ink': color });

/** A tab bar whose icons are alive. A drop of ink leaps to where you go, and wakes what it finds there. */
export function LivingNav({
  places,
  value,
  defaultValue,
  onValueChange,
  label = 'Main',
  className,
  ...props
}: LivingNavProps) {
  const host = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue ?? places[0]?.value);
  const now = value ?? own;
  const at = places.findIndex((place) => place.value === now);
  const settings = useMemo(() => ({ places, at }), [places, at]);
  useStage(host, createNav, settings);
  return (
    <nav aria-label={label} {...props} className={cn(styles.root, className)}>
      <div ref={host}>
        <div data-bar="" className={styles.bar}>
          {places.map((place, index) => {
            const isHere = index === at;
            return (
              <button
                key={place.value}
                type="button"
                aria-current={isHere ? 'page' : undefined}
                style={inkStyle(inkOf(places, index))}
                onClick={() => {
                  setOwn(place.value);
                  if (!isHere) onValueChange?.(place.value);
                }}
                className={styles.place}
              >
                <span aria-hidden className={cn(styles.glow, isHere && styles.glows)} />
                <span aria-hidden data-place="" className={styles.icon} />
                <span className={cn(styles.name, isHere && styles.nameOn)}>{place.label}</span>
              </button>
            );
          })}
        </div>
        <div aria-hidden data-sky="" className={styles.sky} />
      </div>
    </nav>
  );
}
