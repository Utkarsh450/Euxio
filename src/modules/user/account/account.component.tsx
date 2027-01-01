import { AccountMenu } from './account-menu.component';
import { useAccountSync } from './account.hook';
import { useAccountStore } from './account.store';
import { accountStyles as styles } from './account.styles';
import { LoginLink } from './login-link.component';
import { PillShine } from '@/shared/ui/pill-shine';

/** The end of the header: a way in, or the person who is in. */
export function Account() {
  useAccountSync();
  const user = useAccountStore((state) => state.user);
  const status = useAccountStore((state) => state.status);
  if (user) return <AccountMenu user={user} />;
  if (status === 'checking') return <span aria-hidden className={styles.waiting} />;
  return (
    <LoginLink className={styles.login}>
      <PillShine />
      Login
    </LoginLink>
  );
}
