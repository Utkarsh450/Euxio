import { LoaderCircle } from 'lucide-react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { useToggle } from './toggle.hook';
import { markStrokes, STRETCH, THUMB, thumbLeft } from './toggle.shape';
import { toggleStyles as styles } from './toggle.styles';
import type { ToggleProps } from './toggle.types';

/** One line of the cross, which bends into the check. */
function MarkStroke({ from, to, progress }: { from: string; to: string; progress: MotionValue }) {
  return <motion.path d={useTransform(progress, [0, 1], [from, to])} />;
}

export function Toggle({
  label,
  checked,
  onCheckedChange,
  description,
  disabled = false,
  className,
  ...props
}: ToggleProps) {
  const id = useId();
  const toggle = useToggle({ checked, onCheckedChange, disabled });
  const { progress, stretch, pending, error } = toggle;
  const x = useTransform(() => thumbLeft(progress.get(), stretch.get()));
  const width = useTransform(() => THUMB + stretch.get() * STRETCH);

  return (
    <div {...props} className={cn(styles.root, className)}>
      <label className={styles.row}>
        <span className={styles.text}>
          <span className={styles.label}>{label}</span>
          {description && (
            <span id={`${id}-text`} className={styles.description}>
              {description}
            </span>
          )}
        </span>
        <span className={styles.track}>
          <input
            type="checkbox"
            // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- the checkbox itself says whether it is on
            role="switch"
            aria-label={label}
            aria-describedby={description ? `${id}-text` : undefined}
            aria-busy={pending}
            checked={toggle.shown}
            disabled={disabled}
            onChange={toggle.flip}
            onKeyDown={toggle.forgetDrag}
            onPointerDown={toggle.grab}
            onPointerMove={toggle.move}
            onPointerUp={() => toggle.letGo()}
            onPointerCancel={() => toggle.letGo(true)}
            className={cn(styles.input, 'h-11 w-16.5')}
          />
          <motion.span aria-hidden data-thumb="" style={{ x, width }} className={styles.thumb}>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className={cn(styles.mark, pending && styles.away)}
            >
              {markStrokes.map(([from = '', to = '']) => (
                <MarkStroke key={from} from={from} to={to} progress={progress} />
              ))}
            </svg>
            <LoaderCircle className={cn(styles.spinner, pending && styles.busy)} />
          </motion.span>
        </span>
      </label>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
