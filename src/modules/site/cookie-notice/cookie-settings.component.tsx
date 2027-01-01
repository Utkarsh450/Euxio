import { useCookieNoticeStore } from './cookie-notice.store';

export function CookieSettingsButton({ className }: { className?: string }) {
  const reopen = useCookieNoticeStore((state) => state.reopen);
  return (
    <button type="button" onClick={reopen} className={className}>
      Cookie settings
    </button>
  );
}
