import { Check, LoaderCircle } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { Drop } from './share-drops.drop';
import { useShare } from './share-drops.hook';
import { shareDropsStyles as styles } from './share-drops.styles';
import type { ShareDropsProps, ShareOption } from './share-drops.types';

/** Blurs the shapes, then makes the edge sharp again. Shapes that are close flow together. */
const sharpen = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9';

export function ShareDrops({
  name,
  picture,
  options,
  onShare,
  color = '#1f2937',
  hint = 'Tap to share',
  className,
  ...props
}: ShareDropsProps) {
  const id = useId();
  const { root, trigger, open, progress, chosen, status, error, toggle, share } = useShare(onShare);
  const hintOpacity = useTransform(progress, [0, 0.2], [1, 0]);
  const count = options.length;
  const done = options.find((option) => option.id === chosen)?.done ?? 'Shared';

  function iconOf(option: ShareOption) {
    if (option.id === chosen && status === 'pending') {
      return <LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" />;
    }
    return option.id === chosen && status === 'success' ? <Check aria-hidden /> : option.icon;
  }

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      <svg aria-hidden className="absolute size-0">
        <filter id={`${id}-melt`} x="0" y="0" width="100%" height="100%">
          <feGaussianBlur stdDeviation="7" />
          <feColorMatrix values={sharpen} />
        </filter>
      </svg>
      <motion.button
        ref={trigger}
        type="button"
        aria-label={`Share ${name}`}
        aria-expanded={open}
        aria-controls={`${id}-options`}
        onClick={toggle}
        whileTap={{ scale: 0.97 }}
        className={styles.picture}
      >
        {picture}
      </motion.button>
      <motion.span aria-hidden style={{ opacity: hintOpacity }} className={styles.hint}>
        {hint}
      </motion.span>
      <div aria-hidden style={{ filter: `url(#${id}-melt)` }} className={styles.melt}>
        <div className={styles.edge}>
          <span style={{ backgroundColor: color }} className={styles.pool} />
          {options.map((option, index) => (
            <Drop key={option.id} progress={progress} index={index} count={count} color={color} />
          ))}
        </div>
      </div>
      <ul
        id={`${id}-options`}
        aria-label={`Share ${name}`}
        inert={!open}
        className={styles.buttons}
      >
        {options.map((option, index) => (
          <Drop key={option.id} progress={progress} index={index} count={count} color={color}>
            <button
              type="button"
              aria-label={option.label}
              title={option.label}
              aria-busy={option.id === chosen && status === 'pending'}
              onClick={() => share(option.id)}
              className={styles.button}
            >
              {iconOf(option)}
            </button>
          </Drop>
        ))}
      </ul>
      <output className={cn(styles.status, error && styles.error)}>
        {error ?? (status === 'success' && done)}
      </output>
    </div>
  );
}
