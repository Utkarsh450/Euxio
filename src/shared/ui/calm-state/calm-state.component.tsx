import type { LucideIcon } from 'lucide-react';
import { calmStateStyles as styles } from './calm-state.styles';

interface CalmStateProps {
  Icon: LucideIcon;
  title: string;
  text: string;
  /** Tries again. Its presence makes this a failure, which is read out. */
  onRetry?: () => void;
}

/** In place of a list: nothing is there, or it didn’t load. */
export function CalmState({ Icon, title, text, onRetry }: CalmStateProps) {
  return (
    <div role={onRetry && 'alert'} className={styles.root}>
      <Icon aria-hidden className={styles.icon} />
      <p className={styles.title}>{title}</p>
      <p>{text}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.action}>
          Try again
        </button>
      )}
    </div>
  );
}
