import type { ReactNode } from 'react';
import { componentPageStyles as styles } from './component-page.styles';
import type { ComponentSource, SourceState } from './component-page.types';

interface ComponentSourceGateProps {
  state: SourceState;
  onRetry: () => void;
  /** For a second place on the page: leaves the error message to the first. */
  quiet?: boolean;
  /** Shown while the code is on its way, when the usual box has the wrong size. */
  waitingClass?: string;
  children: (source: ComponentSource) => ReactNode;
}

/** Shows a placeholder until the code is here, and a way out when it does not come. */
export function ComponentSourceGate({
  state,
  onRetry,
  quiet = false,
  waitingClass = styles.waiting,
  children,
}: ComponentSourceGateProps) {
  if (state.status === 'ready') return children(state.source);
  if (state.status === 'failed' && quiet) return <p className={styles.quiet}>Not available</p>;
  if (state.status === 'loading') return <div aria-hidden className={waitingClass} />;
  return (
    <div role="alert" className={styles.failed}>
      The code didn’t load. Check your connection and try again.
      <button type="button" onClick={onRetry} className={styles.retry}>
        Try again
      </button>
    </div>
  );
}
