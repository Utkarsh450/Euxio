import { LoginLink, useIsLoggedIn } from '@/modules/user/account';
import { useSavedSlugs } from '@/modules/user/saved';
import { LibraryNavEntry } from './library-nav-entry.component';
import { startGroups } from './library-nav.content';
import { libraryNavStyles as styles } from './library-nav.styles';

/** The pages that aren't components. */
export function LibraryNavStarted({ page, onFollow }: { page: string; onFollow: () => void }) {
  const saved = useSavedSlugs().length;
  const isLoggedIn = useIsLoggedIn();
  return startGroups.map(({ label, entries }) => (
    <div key={label} className={styles.topic}>
      <p className={styles.title}>{label}</p>
      <ul aria-label={label}>
        {entries.map((entry) => (
          <LibraryNavEntry
            key={entry.to}
            entry={entry}
            isCurrent={entry.to === page}
            count={entry.to === '/saved' && saved > 0 ? saved : undefined}
            onFollow={onFollow}
          />
        ))}
        {label === 'Your library' && !isLoggedIn && (
          <li>
            <LoginLink className={styles.link}>Login</LoginLink>
          </li>
        )}
      </ul>
    </div>
  ));
}
