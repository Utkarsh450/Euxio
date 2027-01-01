import { useId } from 'react';
import { frameworks } from './frameworks.content';
import { useFrameworkStore } from './frameworks.store';
import { frameworksStyles as styles } from './frameworks.styles';

/** Asks once which framework people use. Every page follows. */
export function FrameworkChoice({ className = '' }: { className?: string }) {
  const group = useId();
  const framework = useFrameworkStore((state) => state.framework);
  const setFramework = useFrameworkStore((state) => state.setFramework);
  return (
    <fieldset className={`${styles.choice} ${className}`}>
      <legend className="sr-only">Framework</legend>
      {frameworks.map(({ value, label }) => (
        <label key={value} className={styles.option}>
          <input
            type="radio"
            name={group}
            value={value}
            checked={value === framework}
            onChange={() => setFramework(value)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
