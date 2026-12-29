import { LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';

const button =
  'relative inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 whitespace-nowrap text-[0.8125rem] font-medium outline-none transition duration-150 before:absolute before:-inset-x-0.5 before:-inset-y-1.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-97 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:active:scale-100 *:[svg]:size-3.5';

const looks = {
  quiet: `${button} text-muted-foreground hover:bg-foreground/6 hover:text-foreground`,
  outline: `${button} border border-border bg-card hover:bg-foreground/4`,
  approve: `${button} bg-foreground text-background hover:bg-foreground/88`,
} as const;

interface ActionProps {
  look: keyof typeof looks;
  /** The request of this button is on its way. */
  busy?: boolean;
  /** It keeps the focus, but does nothing. */
  waits?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** A small button. While a request is on its way it does nothing, but keeps the focus. */
export function Action({ look, busy = false, waits = false, onClick, children }: ActionProps) {
  return (
    <button
      type="button"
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
