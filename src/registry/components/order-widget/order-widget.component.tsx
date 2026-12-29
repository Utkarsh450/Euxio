import { Minus, Plus } from 'lucide-react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { priceText, within } from './order-widget.logic';
import { orderWidgetStyles as styles } from './order-widget.styles';
import type { OrderWidgetProps } from './order-widget.types';
import { playSound } from '@/registry/core/sound';

export function OrderWidget({
  name,
  detail,
  picture,
  price,
  amount,
  onAmountChange,
  max = 9,
  tone = 'paper',
  className,
  ...props
}: OrderWidgetProps) {
  const [cup, animate] = useAnimate<HTMLSpanElement>();
  const still = useReducedMotion();

  function change(by: number) {
    const next = within(amount + by, max);
    if (next === amount) return;
    playSound('note', next);
    onAmountChange(next);
    if (still) return;
    void animate(cup.current, { y: by > 0 ? -7 : 5, rotate: by * 7 }, { duration: 0.12 }).then(() =>
      animate(cup.current, { y: 0, rotate: 0 }, { type: 'spring', stiffness: 380, damping: 11 }),
    );
  }

  return (
    <Widget {...props} tone={tone} aria-label={name} className={cn(styles.root, className)}>
      <div aria-hidden className={styles.picture}>
        <motion.span ref={cup} className="*:size-10">
          {picture}
        </motion.span>
      </div>
      <div className={styles.words}>
        <div className="min-w-0">
          <p className={styles.name}>{name}</p>
          <p className={styles.detail}>{detail}</p>
        </div>
        <RollingNumber
          value={price * Math.max(1, amount)}
          format={priceText}
          className={styles.price}
        />
      </div>
      <div className={styles.foot}>
        <button
          type="button"
          aria-label="One less"
          aria-disabled={amount <= 0}
          onClick={() => change(-1)}
          className={styles.button}
        >
          <Minus aria-hidden className="size-4" />
        </button>
        <output aria-label="Amount">
          <RollingNumber value={amount} className={styles.price} />
        </output>
        <button
          type="button"
          aria-label="One more"
          aria-disabled={amount >= max}
          onClick={() => change(1)}
          className={styles.button}
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
    </Widget>
  );
}
