import { useRef } from 'react';
import { DeviceRow } from './device-row.component';
import { useDevices } from './devices.hook';
import { devicesStyles as styles } from './devices.styles';
import { DevicesWaiting } from './devices-waiting.component';

export function DeviceList() {
  const { list, failed, work, message, retry, more, logOut, logOutOthers } = useDevices();
  const root = useRef<HTMLUListElement>(null);

  if (failed) {
    return (
      <div role="alert" className={styles.failed}>
        <p className="grow">Your devices didn’t load.</p>
        <button type="button" onClick={() => void retry()} className={styles.retry}>
          Try again
        </button>
      </div>
    );
  }
  if (!list) return <DevicesWaiting />;

  /** The pressed button may be gone afterwards, so the keyboard goes on from the list. */
  async function thenFocus(change: Promise<void>) {
    await change;
    root.current?.focus();
  }
  const hasOthers = list.next !== null || list.devices.some(({ current }) => !current);

  return (
    <>
      <ul ref={root} tabIndex={-1} aria-label="Your devices" className={styles.list}>
        {list.devices.map((device) => (
          <DeviceRow
            key={device.id}
            device={device}
            now={list.at}
            leaving={typeof work === 'object' && work?.id === device.id}
            disabled={work !== null}
            onLogOut={() => void thenFocus(logOut(device))}
          />
        ))}
      </ul>
      {hasOthers && (
        <div className={styles.actions}>
          {list.next && (
            <button
              type="button"
              disabled={work !== null}
              onClick={() => void more()}
              className={styles.button}
            >
              {work === 'more' ? 'Loading…' : 'Show more'}
            </button>
          )}
          <button
            type="button"
            disabled={work !== null}
            onClick={() => void thenFocus(logOutOthers())}
            className={styles.button}
          >
            {work === 'others' ? 'Logging out…' : 'Log out all other devices'}
          </button>
        </div>
      )}
      <output className={styles.message}>{message}</output>
    </>
  );
}
