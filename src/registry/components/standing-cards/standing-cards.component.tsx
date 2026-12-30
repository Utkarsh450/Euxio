import { useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createStandingStage } from './standing-cards.stage';
import { standingCardsStyles as styles } from './standing-cards.styles';
import type { StandingCardsProps } from './standing-cards.types';

/** Pictures that stand in a row. Point at one to see it, click it to tip the row, drag to walk around. */
export function StandingCards({
  label,
  cards,
  gap = 0.52,
  push = 1,
  rest = 1.4,
  onSelect,
  onPointerLeave,
  className,
  ...props
}: StandingCardsProps) {
  const root = useRef<HTMLElement>(null);
  const [shown, setShown] = useState<string | null>(null);
  const stage = useStage(root, createStandingStage, { count: cards.length, gap, push, rest });

  function point(index: number) {
    stage.current?.point(index);
    setShown(cards[index]?.label ?? null);
  }
  return (
    <section
      {...props}
      ref={root}
      aria-label={label}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        point(-1);
      }}
      className={cn(styles.root, className)}
    >
      <div className={styles.stage}>
        <div data-floor className={styles.world}>
          {cards.map(({ id, label: name, src }, index) => (
            <div key={id} className={styles.slot}>
              <span aria-hidden className={styles.shadow} />
              <button
                type="button"
                aria-label={name}
                onPointerEnter={() => point(index)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) point(index);
                }}
                onBlur={() => point(-1)}
                onClick={() => {
                  if (stage.current?.press(index) === false) return;
                  playSound('drop');
                  onSelect?.(id);
                }}
                className={styles.card}
              >
                <img
                  loading="lazy"
                  src={src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  className={styles.picture}
                />
                <span aria-hidden className={styles.shade} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <p aria-hidden data-shown={shown === null ? undefined : ''} className={styles.name}>
        {shown}
      </p>
    </section>
  );
}
