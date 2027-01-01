const KEY = 'account-was-logged-in';

/** The login itself is in a cookie that scripts can not see. This only says that asking is worth it. */
export function readHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

export function writeHint(loggedIn: boolean): void {
  try {
    if (loggedIn) window.localStorage.setItem(KEY, 'yes');
    else window.localStorage.removeItem(KEY);
  } catch {
    // Without storage people stay logged in until they leave the page.
  }
}
