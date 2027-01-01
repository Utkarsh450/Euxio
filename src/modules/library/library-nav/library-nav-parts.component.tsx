import { Link } from 'react-router';
import { kindPath, ofKind, type Kind } from '@/modules/library/showcase';
import { parts } from './library-nav.content';
import { libraryNavStyles as styles } from './library-nav.styles';

/** Chooses which part of the library the list shows, and says its name below. */
export function LibraryNavParts({ kind, openSlug }: { kind: Kind; openSlug: string | null }) {
  const open = parts.findIndex(({ kind: value }) => value === kind);
  return (
    <>
      <div className={styles.parts}>
        <span
          aria-hidden
          style={{ transform: `translateX(${open * 100}%)` }}
          className={styles.partLight}
        />
        <ul aria-label="Parts of the library" className="contents">
          {parts.map(({ kind: value, label, Icon }) => (
            <li key={value}>
              <Link
                to={kindPath(value, openSlug ?? undefined)}
                preventScrollReset
                title={label}
                aria-label={label}
                aria-current={value === kind ? 'true' : undefined}
                className={styles.part}
              >
                <Icon aria-hidden className={styles.icon} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.partName}>
        {parts[open]?.label}
        <span className={styles.count}>{ofKind(kind).length}</span>
      </p>
    </>
  );
}
