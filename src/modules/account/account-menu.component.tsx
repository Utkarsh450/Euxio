import { Bookmark, Bug, Inbox, LogOut, MonitorSmartphone } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useDismiss } from '@/registry/core/dismiss';
import { AccountFace } from './account-face.component';
import { useAccountStore } from './account.store';
import { accountStyles as styles } from './account.styles';
import { takesDesigns } from '@/shared/config/design-uploads';
import type { AccountUser } from './account.types';

export function AccountMenu({ user }: { user: AccountUser }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const logOut = useAccountStore((state) => state.logOut);
  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') trigger.current?.focus();
  });

  async function leave() {
    setLeaving(true);
    await logOut();
    setLeaving(false);
  }

  return (
    <div ref={root} className={styles.root}>
      <button
        ref={trigger}
        type="button"
        aria-label={`Account of ${user.name}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={styles.trigger}
      >
        <AccountFace key={user.avatarUrl} user={user} />
      </button>
      <div id={id} hidden={!open} className={styles.panel}>
        <div className={styles.person}>
          <p className={styles.name}>{user.name}</p>
          <p className={styles.email}>{user.email}</p>
        </div>
        <Link to="/saved" onClick={() => setOpen(false)} className={styles.item}>
          <Bookmark aria-hidden className={styles.icon} />
          Saved components
        </Link>
        <Link to="/devices" onClick={() => setOpen(false)} className={styles.item}>
          <MonitorSmartphone aria-hidden className={styles.icon} />
          Your devices
        </Link>
        {user.isAdmin && takesDesigns && (
          <Link to="/review" onClick={() => setOpen(false)} className={styles.item}>
            <Inbox aria-hidden className={styles.icon} />
            Approvals
          </Link>
        )}
        {user.isAdmin && (
          <Link to="/errors" onClick={() => setOpen(false)} className={styles.item}>
            <Bug aria-hidden className={styles.icon} />
            Errors
          </Link>
        )}
        <button
          type="button"
          disabled={leaving}
          onClick={() => void leave()}
          className={styles.item}
        >
          <LogOut aria-hidden className={styles.icon} />
          {leaving ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </div>
  );
}
