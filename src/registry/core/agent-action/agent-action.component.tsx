import { LoaderCircle } from 'lucide-react';
import type { ReactNode, Ref } from 'react';

const button =
  'relative inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 whitespace-nowrap text-sm font-medium outline-none transition duration-150 before:absolute before:-inset-x-0.5 before:-inset-y-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-97 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:active:scale-100 *:[svg]:size-4';

const looks = {
  quiet: `${button} text-muted-foreground hover:bg-foreground/6 hover:text-foreground`,
  /* Lies a little above the card. In dark mode the light catches its upper edge. */
  outline: `${button} bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_1px_rgb(0_0_0/0.05),0_3px_5px_-2px_rgb(0_0_0/0.08)] hover:bg-muted dark:bg-foreground/8 dark:shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(255_255_255/0.06)] dark:hover:bg-foreground/12`,
  approve: `${button} bg-foreground bg-[linear-gradient(rgb(255_255_255/0.14),transparent_50%,rgb(0_0_0/0.08))] text-background shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.3),0_1px_2px_rgb(0_0_0/0.18),0_4px_8px_-3px_rgb(0_0_0/0.18)] hover:opacity-90`,
} as const;

interface ActionProps {
  look: keyof typeof looks;
  /** The request of this button is on its way. */
  busy?: boolean;
  /** It keeps the focus, but does nothing. */
  waits?: boolean;
  /** Says more than the words on it, for screen readers. It has to begin with them. */
  label?: string;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
  children: ReactNode;
}

/** A small button. While a request is on its way it does nothing, but keeps the focus. */
export function Action({
  look,
  busy = false,
  waits = false,
  label,
  ref,
  onClick,
  children,
}: ActionProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-disabled={waits}
      onClick={() => {
        if (!waits) onClick();
      }}
      className={looks[look]}
    >
      {busy && <LoaderCircle aria-hidden className="motion-safe:animate-spin" />}
      {children}
    </button>
  );
}
