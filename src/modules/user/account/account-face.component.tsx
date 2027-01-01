import { useState } from 'react';
import { accountStyles as styles } from './account.styles';
import type { AccountUser } from './account.types';

/** The picture of a person, or their first letter while there is none. */
export function AccountFace({ user }: { user: AccountUser }) {
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden className={styles.face}>
      {user.avatarUrl && !failed ? (
        <img
          src={user.avatarUrl}
          alt=""
          width={36}
          height={36}
          // Google sees no address of ours.
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={styles.picture}
        />
      ) : (
        user.name.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
