import { useId } from 'react';
import { managers, useManagerStore } from './install.store';
import { installStyles as styles } from './install.styles';

export function ManagerChoice() {
  const group = useId();
  const manager = useManagerStore((state) => state.manager);
  const setManager = useManagerStore((state) => state.setManager);
  return (
    <fieldset className={styles.managers}>
      <legend className="sr-only">Package manager</legend>
      {managers.map((name) => (
        <label key={name} className={styles.manager}>
          <input
            type="radio"
            name={group}
            value={name}
            checked={name === manager}
            onChange={() => setManager(name)}
            className={styles.managerInput}
          />
          {name}
        </label>
      ))}
    </fieldset>
  );
}
