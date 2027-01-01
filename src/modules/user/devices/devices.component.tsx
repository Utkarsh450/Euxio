import { LoginLink, useAccountId } from '@/modules/user/account';
import { DeviceList } from './device-list.component';
import { DevicesWaiting } from './devices-waiting.component';
import { devicesStyles as styles } from './devices.styles';

/** Where a person is logged in, and a way to log out from afar. */
export function Devices() {
  const person = useAccountId();
  return (
    <article className={styles.page}>
      <h1 className={styles.title}>Your devices</h1>
      {person === null ? (
        <p className={styles.lead}>
          <LoginLink className={styles.login}>Log in</LoginLink> to see where you use your account.
        </p>
      ) : (
        <>
          <p className={styles.lead}>
            Stay logged in on as many devices as you like. If you don’t know one, log it out.
          </p>
          {person ? <DeviceList key={person} /> : <DevicesWaiting />}
        </>
      )}
    </article>
  );
}
