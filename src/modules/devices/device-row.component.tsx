import { Laptop, MonitorSmartphone, Smartphone, Tablet } from 'lucide-react';
import { activity, deviceName } from './devices.format';
import { devicesStyles as styles } from './devices.styles';
import type { Device } from './devices.types';

const icons = {
  computer: Laptop,
  phone: Smartphone,
  tablet: Tablet,
  unknown: MonitorSmartphone,
} as const;

interface DeviceRowProps {
  device: Device;
  now: number;
  /** This one is being logged out. */
  leaving: boolean;
  disabled: boolean;
  onLogOut: () => void;
}

export function DeviceRow({ device, now, leaving, disabled, onLogOut }: DeviceRowProps) {
  const Icon = icons[device.kind];
  const name = deviceName(device);
  return (
    <li className={styles.row}>
      <span aria-hidden className={styles.icon}>
        <Icon className="size-5" />
      </span>
      <div className={styles.text}>
        <p className={styles.name}>
          {name}
          {device.current && <span className={styles.badge}>This device</span>}
        </p>
        <p className={styles.activity}>{activity(device, now)}</p>
      </div>
      {!device.current && (
        <button
          type="button"
          aria-label={`Log out ${name}`}
          disabled={disabled}
          onClick={onLogOut}
          className={styles.button}
        >
          {leaving ? 'Logging out…' : 'Log out'}
        </button>
      )}
    </li>
  );
}
