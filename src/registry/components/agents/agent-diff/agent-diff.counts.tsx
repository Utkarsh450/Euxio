import { agentDiffStyles as styles } from './agent-diff.styles';

/** How many lines came and went. */
export function Counts({ added, removed }: { added: number; removed: number }) {
  if (added + removed === 0) return null;
  return (
    <span className={styles.counts}>
      {added > 0 && (
        <span className={styles.plus}>
          +{added.toLocaleString('en')}
          <span className="sr-only"> added </span>
        </span>
      )}
      {removed > 0 && (
        <span className={styles.minus}>
          −{removed.toLocaleString('en')}
          <span className="sr-only"> removed </span>
        </span>
      )}
    </span>
  );
}
