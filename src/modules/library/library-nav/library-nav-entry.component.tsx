import { Link } from 'react-router';
import type { NavEntry } from './library-nav.content';
import { libraryNavStyles as styles } from './library-nav.styles';

interface LibraryNavEntryProps {
  entry: NavEntry;
  isCurrent: boolean;
  count?: number | undefined;
  onFollow: () => void;
}

export function LibraryNavEntry({ entry, isCurrent, count, onFollow }: LibraryNavEntryProps) {
  const { label, to, soon } = entry;
  return (
    <li>
      <Link
        to={to}
        onClick={onFollow}
        aria-current={isCurrent ? 'page' : undefined}
        className={styles.link}
      >
        {label}
        {soon && <span className={styles.tag}>Soon</span>}
        {count !== undefined && <span className={styles.tag}>{count}</span>}
      </Link>
    </li>
  );
}
