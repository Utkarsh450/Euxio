import { Check, Minus } from 'lucide-react';
import { dataTableStyles as styles } from './data-table.styles';

interface RowCheckProps {
  label: string;
  checked: boolean;
  /** Some rows are selected, but not all. */
  partly?: boolean;
  onChange: () => void;
}

export function RowCheck({ label, checked, partly = false, onChange }: RowCheckProps) {
  const Icon = partly ? Minus : Check;
  return (
    <span className={styles.check}>
      <input
        ref={(box) => {
          if (box) box.indeterminate = partly;
        }}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={onChange}
        className={styles.box}
      />
      <span aria-hidden className={styles.face}>
        <Icon className={styles.tick} />
      </span>
    </span>
  );
}
