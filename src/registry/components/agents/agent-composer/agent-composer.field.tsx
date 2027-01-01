import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/registry/core/utils';
import type { Found } from './agent-composer.mentions';
import { agentComposerStyles as styles } from './agent-composer.styles';

interface FieldProps extends Omit<ComponentPropsWithRef<'textarea'>, 'value' | 'className'> {
  value: string;
  found: readonly Found[];
}

/** The text. A copy lies behind it: it gives the height, and colors the mentions. */
export function Field({ value, found, ...props }: FieldProps) {
  return (
    <div className={styles.scroll}>
      <div className={styles.field}>
        <div aria-hidden className={cn(styles.text, styles.mirror)}>
          {found.map(({ start, end }, at) => (
            <span key={start}>
              {value.slice(found[at - 1]?.end ?? 0, start)}
              <span data-mention className={styles.mention}>
                {value.slice(start, end)}
              </span>
            </span>
          ))}
          {/* The space gives an empty last line its height. */}
          {value.slice(found.at(-1)?.end ?? 0)}{' '}
        </div>
        <textarea {...props} rows={1} value={value} className={cn(styles.text, styles.textarea)} />
      </div>
    </div>
  );
}
