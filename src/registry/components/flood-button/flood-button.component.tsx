import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { useFlood } from './flood-button.hook';
import type { FloodButtonProps } from './flood-button.types';

const root =
  'group/flood relative isolate inline-flex h-12 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-foreground/15 bg-background px-6 text-base font-medium whitespace-nowrap text-foreground outline-none transition-transform duration-150 select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50';
const words = 'inline-flex items-center gap-2 *:[svg]:size-[1.15em]';

/** Runs your handler first, and then ours. */
const both =
  <Event,>(yours: ((event: Event) => void) | undefined, ours: (event: Event) => void) =>
  (event: Event) => {
    yours?.(event);
    ours(event);
  };

/** A button that fills with color like water. The words change exactly where the water is. */
export function FloodButton({
  color = 'var(--primary)',
  ink = 'var(--primary-foreground)',
  href,
  target,
  type = 'button',
  disabled = false,
  className,
  children,
  ...props
}: FloodButtonProps) {
  const flood = useFlood();
  const shared = {
    ...props,
    onPointerEnter: both(props.onPointerEnter, flood.enter),
    onPointerLeave: both(props.onPointerLeave, flood.leave),
    onPointerDown: both(props.onPointerDown, flood.press),
    onFocus: both(props.onFocus, flood.focus),
    onBlur: both(props.onBlur, flood.blur),
    className: cn(root, className),
  };
  const inside = (
    <>
      <span className={words}>{children}</span>
      <motion.span
        aria-hidden
        data-flood
        style={{ clipPath: flood.clipPath, opacity: flood.opacity, background: color, color: ink }}
        className="pointer-events-none absolute -inset-px flex items-center justify-center"
      >
        <span className={words}>{children}</span>
      </motion.span>
    </>
  );
  return href === undefined ? (
    <button {...shared} type={type} disabled={disabled}>
      {inside}
    </button>
  ) : (
    <a {...shared} href={href} target={target}>
      {inside}
    </a>
  );
}
