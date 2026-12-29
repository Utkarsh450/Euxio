import type { PointerEvent } from 'react';
import { Link } from 'react-router';
import {
  componentPath,
  newestRound,
  preloadDemo,
  type Kind,
  type ShowcaseItem,
} from '@/modules/showcase';
import { libraryNavStyles as styles } from './library-nav.styles';

interface LibraryNavTopicProps {
  label: string;
  items: readonly ShowcaseItem[];
  kind: Kind;
  openSlug: string | null;
  onFollow: () => void;
  onPeek: (item: ShowcaseItem, event: PointerEvent<HTMLElement>) => void;
}

/** One category and the names in it. */
export function LibraryNavTopic({
  label,
  items,
  kind,
  openSlug,
  onFollow,
  onPeek,
}: LibraryNavTopicProps) {
  if (items.length === 0) return null;
  return (
    <div className={styles.topic}>
      <p className={styles.title}>
        {label}
        <span className={styles.count}>{items.length}</span>
      </p>
      <ul aria-label={label}>
        {items.map((item) => {
          const { slug, name, round } = item;
          return (
            <li key={slug}>
              <Link
                to={componentPath(slug, kind)}
                onClick={onFollow}
                onPointerEnter={(event) => {
                  preloadDemo(slug);
                  onPeek(item, event);
                }}
                onFocus={() => preloadDemo(slug)}
                aria-current={slug === openSlug ? 'page' : undefined}
                className={styles.link}
              >
                <span className="truncate">{name}</span>
                {round === newestRound && <span className={styles.fresh}>New</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
