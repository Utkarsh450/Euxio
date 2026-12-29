import { useId, type ChangeEvent } from 'react';
import { Problem } from './problem.component';
import { textFieldStyles as styles } from './text-field.styles';

interface TextFieldProps {
  name: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  /** An address gets the right keyboard on a phone. `lines` is a longer text that may wrap. */
  kind?: 'text' | 'address' | 'lines';
  placeholder?: string;
  autoComplete?: string;
  /** Shows how many characters are used, while you write. */
  most?: number;
  problem?: string | undefined;
}

/** The label reaches over the whole field, so all of it can be pressed. */
export function TextField({
  name,
  label,
  value,
  onValueChange,
  kind = 'text',
  autoComplete = 'off',
  most,
  problem,
  ...rest
}: TextFieldProps) {
  const id = useId();
  const shared = {
    ...rest,
    id,
    name,
    value,
    autoComplete,
    maxLength: most,
    'aria-invalid': problem !== undefined,
    'aria-describedby': problem && `${id}-problem`,
    onChange: ({ target }: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      // It is shown as one paragraph.
      onValueChange(target.value.replaceAll(/\s*\n\s*/g, ' ')),
    className: styles.input,
  };
  return (
    <div>
      <div className={styles.field}>
        <span className={styles.labelRow}>
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
          {most && (
            <span aria-hidden className={styles.count}>
              {value.trim().length}/{most}
            </span>
          )}
        </span>
        {kind === 'lines' ? (
          <textarea rows={2} {...shared} />
        ) : (
          <input type="text" inputMode={kind === 'address' ? 'url' : undefined} {...shared} />
        )}
      </div>
      <Problem id={`${id}-problem`} text={problem} />
    </div>
  );
}
