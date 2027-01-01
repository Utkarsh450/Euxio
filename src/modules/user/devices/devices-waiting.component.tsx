import { devicesStyles as styles } from './devices.styles';

/** Stands where the list will be. */
export function DevicesWaiting() {
  return (
    <div aria-busy>
      <span className="sr-only">Loading your devices</span>
      <div aria-hidden className={styles.waiting} />
    </div>
  );
}
