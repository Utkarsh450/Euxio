import type { MouseEvent, ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useHydrated } from '@/shared/lib/use-hydrated';
import { NoticeDialog } from '@/shared/ui/notice-dialog';
import { apiUrl, loginUrl } from './account.config';
import { useAccountStore } from './account.store';

interface LoginLinkProps {
  className: string;
  children: ReactNode;
}

/** Opens the login over the page. Without scripts it leads to Google, and back to this page. */
export function LoginLink({ className, children }: LoginLinkProps) {
  const { pathname, search, hash } = useLocation();
  // The static HTML does not know the whole address.
  const href = loginUrl(useHydrated() ? `${pathname}${search}${hash}` : '/');
  const openLogin = useAccountStore((state) => state.setLoginOpen);

  if (!apiUrl) {
    return (
      <NoticeDialog
        title="Login isn’t set up here"
        message="This copy of the website runs without its server. You can still use everything else."
        triggerClassName={className}
      >
        {children}
      </NoticeDialog>
    );
  }

  function press(event: MouseEvent) {
    // A new tab or window opens the plain link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openLogin(true);
  }

  return (
    <a href={href} rel="nofollow" aria-haspopup="dialog" onClick={press} className={className}>
      {children}
    </a>
  );
}
