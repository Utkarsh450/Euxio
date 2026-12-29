import { useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { createFanStage } from './card-fan.stage';
import { cardFanStyles as styles } from './card-fan.styles';
import type { CardFanProps } from './card-fan.types';

const steps: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };

/** Pictures held like a hand of cards. Drag or flick the fan, click a card, or use the arrow keys. */
export function CardFan({
  label,
  cards,
  defaultIndex = 0,
  spread = 15,
  reach = 1.5,
  onChange,
  className,
  ...props
}: CardFanProps) {
  const root = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(defaultIndex);
  const stage = useStage(root, createFanStage, {
    count: cards.length,
    start: defaultIndex,
    spread,
    reach,
    onFront: (index) => {
      setFront(index);
      playSound('tick');
      onChange?.(index);
    },
  });
  const name = cards[front]?.label ?? '';
  return (
    <section
      {...props}
      aria-roledescription="carousel"
      aria-label={label}
      className={cn(styles.root, className)}
    >
      <p aria-live="polite" className={styles.name}>
        <TextSwap id={name}>{name}</TextSwap>
      </p>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the arrow keys turn the whole group */}
      <div
        ref={root}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for forms
        role="group"
        aria-label={`${name}, ${front + 1} of ${cards.length}`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrow keys turn it
        tabIndex={0}
        onKeyDown={(event) => {
          const step = steps[event.key];
          if (!step) return;
          event.preventDefault();
          stage.current?.goTo(front + step);
        }}
        className={styles.stage}
      >
        {cards.map(({ id, label: title, src }, index) => (
          <button
            key={id}
            type="button"
            data-card
            tabIndex={-1}
            aria-label={title}
            aria-current={index === front ? 'true' : undefined}
            onClick={() => {
              if (!stage.current?.wasDragged()) stage.current?.goTo(index);
            }}
            className={styles.card}
          >
            <img src={src} alt="" draggable={false} decoding="async" className={styles.picture} />
            <span aria-hidden className={styles.dim} />
          </button>
        ))}
      </div>
    </section>
  );
}
