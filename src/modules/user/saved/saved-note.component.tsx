import { LoginLink, useIsLoggedIn } from '@/modules/user/account';
import { useSavedStore } from './saved.store';

/** Says where the list is kept. */
export function SavedNote() {
  const isLoggedIn = useIsLoggedIn();
  const waiting = useSavedStore(({ failed, changes }) => failed && changes.length > 0);
  if (isLoggedIn) {
    return (
      <output>
        {waiting
          ? 'Your last changes are only in this browser. We’ll send them when the server is back.'
          : 'Kept in your account, so you find them on every device.'}
      </output>
    );
  }
  return (
    <>
      Kept in this browser.{' '}
      <LoginLink className="cursor-pointer text-link underline underline-offset-3">
        Log in
      </LoginLink>{' '}
      to find them on every device.
    </>
  );
}
