import { CircleAlert } from 'lucide-react';
import { textFieldStyles as styles } from './text-field.styles';

/** What is wrong with one field. */
export function Problem({ id, text }: { id: string; text: string | undefined }) {
  if (!text) return null;
  return (
    <p id={id} className={styles.problem}>
      <CircleAlert aria-hidden className={styles.problemIcon} />
      {text}
    </p>
  );
}
