import { useState } from 'react';
import { timeAgo } from './error-reports.logic';
import { errorReportsStyles as styles } from './error-reports.styles';
import type { KnownError } from './error-reports.types';

interface ErrorRowProps {
  error: KnownError;
  onFix: () => Promise<unknown>;
}

export function ErrorRow({ error, onFix }: ErrorRowProps) {
  const { source, message, stack, path, device, times, lastSeenAt } = error;
  const [busy, setBusy] = useState(false);
  const facts = [source === 'server' ? 'Server' : 'Website', path, device, timeAgo(lastSeenAt)];

  async function fix() {
    setBusy(true);
    await onFix();
    setBusy(false);
  }

  return (
    <li className={styles.row}>
      <div className={styles.head}>
        <p className={styles.name}>{message}</p>
        <span className={styles.times}>{times === 1 ? 'Once' : `${times} times`}</span>
      </div>
      <p className={styles.facts}>{facts.filter(Boolean).join(' · ')}</p>
      <div className={styles.foot}>
        <details className={styles.details}>
          <summary className={styles.summary}>Where in the code</summary>
          <pre className={styles.stack}>{stack ?? 'It did not say.'}</pre>
        </details>
        <button
          type="button"
          disabled={busy}
          aria-label={`Fixed: ${message}`}
          onClick={() => void fix()}
          className={styles.button}
        >
          Fixed
        </button>
      </div>
    </li>
  );
}
