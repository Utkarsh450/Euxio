import { useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createTossStage } from './card-toss.stage';
import { cardTossStyles as styles } from './card-toss.styles';
import type { CardTossProps } from './card-toss.types';

const two = (count: number) => String(count).padStart(2, '0');

/** Cards that turn over in the air between two piles. Drag them across, or click a pile. */
export function CardToss({
  label,
  cards,
  playing = false,
  height = 0.95,
  flips = 1,
  onChange,
  onKeyDown,
  className,
  ...props
}: CardTossProps) {
  const root = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState(0);
  const { length: count } = cards;
  const stage = useStage(root, createTossStage, {
    count,
    playing,
    height,
    flips,
    onMoved: (next) => {
      setMoved(next);
      playSound('tick');
      onChange?.(next);
    },
  });
  const goals: Readonly<Record<string, number>> = {
    ArrowRight: moved + 1,
    ArrowUp: moved + 1,
    ArrowLeft: moved - 1,
    ArrowDown: moved - 1,
    Home: 0,
    End: count,
  };
  const top = cards[moved - 1]?.label;
  return (
    <div
      {...props}
      ref={root}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an input cannot hold the cards
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={Math.min(moved, count)}
      aria-valuetext={`${moved} of ${count} moved${top ? `, ${top} on top` : ''}`}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const goal = goals[event.key];
        if (goal === undefined) return;
        event.preventDefault();
        stage.current?.goTo(goal);
      }}
      className={cn(styles.root, className)}
    >
      <div className={styles.piles}>
        {cards.map(({ id, src }) => (
          <div key={id} data-card className={styles.card}>
            <span className={styles.face}>
              <img src={src} alt="" draggable={false} decoding="async" className={styles.picture} />
            </span>
            <span className={styles.back} />
          </div>
        ))}
      </div>
      <p aria-hidden className={styles.counts}>
        <span className={styles.left}>{two(count - moved)}</span>
        <span className={styles.right}>{two(moved)}</span>
      </p>
    </div>
  );
}
