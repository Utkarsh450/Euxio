import type { ReactNode } from 'react';
import { Code } from '@/registry/core/code';
import { CopyButton } from './agent-tool-call.copy';
import { fieldsOf, valueText } from './agent-tool-call.logic';
import { agentToolCallStyles as styles } from './agent-tool-call.styles';
import type { ToolCallStatus } from './agent-tool-call.types';

function Part({ name, text, children }: { name: string; text?: string; children: ReactNode }) {
  return (
    <div className={styles.part}>
      <div className={styles.partHead}>
        {name}
        {text && <CopyButton text={text} what={name.toLowerCase()} />}
      </div>
      {children}
    </div>
  );
}

/** What went in. */
export function Input({ value }: { value: unknown }) {
  const fields = fieldsOf(value);
  const text = valueText(value);
  return (
    <Part name="Input" text={text}>
      {fields ? (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it
        <dl tabIndex={0} className={styles.fields}>
          {fields.map(([name, field]) => (
            <div key={name} className={styles.field}>
              <dt className={styles.fieldName}>{name}</dt>
              <dd className={styles.fieldText}>{field === '' ? 'Empty' : field}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <Code className={styles.code}>{text}</Code>
      )}
    </Part>
  );
}

const nothing = {
  queued: 'It has not started yet.',
  running: 'Nothing yet. It is still running.',
  done: 'It returned nothing.',
  failed: 'It failed before it returned anything.',
} as const;

/** What came out, or why there is nothing. */
export function Output({ value, status }: { value: unknown; status: ToolCallStatus }) {
  const text = value === undefined ? '' : valueText(value);
  return (
    <Part name="Output" text={text}>
      {text ? (
        <Code className={styles.code}>{text}</Code>
      ) : (
        <p className={styles.empty}>{nothing[status]}</p>
      )}
    </Part>
  );
}
