/** Only pages of our own website, so nobody can use the login to send people elsewhere. */
export function safePath(returnTo: string | undefined, webOrigin: string): string {
  if (!returnTo?.startsWith('/')) return '/';
  const url = URL.parse(returnTo, webOrigin);
  return url?.origin === webOrigin ? `${url.pathname}${url.search}${url.hash}` : '/';
}

export type LoginResult = 'done' | 'cancelled' | 'failed' | 'suspended';

/** The page people came from, with the result of the login in its address. */
export function returnUrl(path: string, webOrigin: string, login: LoginResult): string {
  const url = new URL(safePath(path, webOrigin), webOrigin);
  url.searchParams.set('login', login);
  return url.href;
}
