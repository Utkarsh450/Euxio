import { loginUrl, readResult } from './account.config';
import type { LoginResult } from './account.types';

/** Both are also in `public/login-done.html`, the page on which the window ends. */
const DONE_PAGE = '/login-done.html';
const CHANNEL = 'account-login';

const WIDTH = 480;
const HEIGHT = 640;
/** Below this, phones would open a new tab instead of a window. */
const SMALLEST_SCREEN = 640;

/** At the top and in the middle of the browser window. */
export function windowPlace({
  screenX,
  screenY,
  outerWidth,
}: Pick<Window, 'screenX' | 'screenY' | 'outerWidth'>): string {
  const left = Math.round(screenX + (outerWidth - WIDTH) / 2);
  return `popup,width=${WIDTH},height=${HEIGHT},left=${left},top=${Math.round(screenY + 80)}`;
}

/** Opens Google in a small window. Returns false when the browser does not allow one. */
export function openLoginWindow(): boolean {
  if (window.innerWidth < SMALLEST_SCREEN) return false;
  // The name makes a second click use the same window again.
  const opened = window.open(loginUrl(DONE_PAGE), CHANNEL, windowPlace(window));
  opened?.focus();
  return opened !== null;
}

/** Google cuts the tie between the two windows, so they talk through a channel of our website. */
export function listenForLogin(onResult: (result: LoginResult) => void): () => void {
  const channel = new BroadcastChannel(CHANNEL);
  channel.addEventListener('message', ({ data }: MessageEvent<unknown>) => {
    const result = readResult(data);
    if (result) onResult(result);
  });
  return () => channel.close();
}
