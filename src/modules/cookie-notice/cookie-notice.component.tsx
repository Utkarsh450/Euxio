import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useCookieNoticeStore } from './cookie-notice.store';
import { cookieNoticeStyles as styles } from './cookie-notice.styles';

/** It is on every page, so it moves with plain CSS and needs no animation library. */
export function CookieNotice() {
  const open = useCookieNoticeStore((state) => state.open);
  const choice = useCookieNoticeStore((state) => state.choice);
  const choose = useCookieNoticeStore((state) => state.choose);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    void useCookieNoticeStore.persist.rehydrate();
  }, []);

  // Someone who already chose has opened it from the footer, so take them to it.
  const reopened = open && choice !== null;
  useEffect(() => {
    if (reopened) ref.current?.focus();
  }, [reopened]);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="cookie-title"
      className={styles.root}
      hidden={!open}
    >
      <h2 id="cookie-title" className={styles.title}>
        Cookies
      </h2>
      <p className={styles.text}>
        We save your theme and this choice in your browser. There’s no tracking today. If we add
        visitor statistics later, can we include you? You can change this under “Cookie settings” in
        the footer.{' '}
        <Link to="/privacy" className={styles.link}>
          Privacy
        </Link>
      </p>
      <div className={styles.actions}>
        <button type="button" onClick={() => choose('declined')} className={styles.decline}>
          Decline
        </button>
        <button type="button" onClick={() => choose('accepted')} className={styles.accept}>
          Accept
        </button>
      </div>
    </section>
  );
}
