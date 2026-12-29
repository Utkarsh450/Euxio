import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { CommunityCard } from './community-card.component';
import type { useInspirations } from './inspirations.hook';
import { useInspirationsStore } from './inspirations.store';
import { inspirationsStyles as styles } from './inspirations.styles';

const placeholders = ['one', 'two', 'three'];

/** What people sent us, with a place for the next one. */
export function CommunityDesigns({
  first,
  retry,
  hasMore,
  work,
  more,
}: ReturnType<typeof useInspirations>) {
  const designs = useInspirationsStore((state) => state.designs);
  return (
    <section
      aria-label="From people like you"
      aria-busy={first === 'loading'}
      className={styles.group}
    >
      <h2 className={styles.groupTitle}>From people like you</h2>
      {first === 'failed' ? (
        <div role="alert" className={styles.trouble}>
          <p>These designs didn’t load. Check your connection.</p>
          <button type="button" onClick={retry} className={styles.again}>
            Try again
          </button>
        </div>
      ) : (
        <ul className={styles.grid}>
          {first === 'loading' &&
            placeholders.map((name) => (
              <li key={name} aria-hidden className={`${styles.card} motion-safe:animate-pulse`}>
                <span className={styles.frame} />
                <span className={`${styles.bar} mx-2.5 mt-4.5 h-4 w-32`} />
                <span className={`${styles.bar} mx-2.5 mt-3 h-3 w-44`} />
                <span className={styles.foot} />
              </li>
            ))}
          {designs.map((design) => (
            <CommunityCard key={design.slug} design={design} />
          ))}
          {first === 'ready' && !hasMore && (
            <li className="flex">
              <Link to="/request" className={styles.invite}>
                <Plus aria-hidden className={styles.inviteIcon} />
                <span className="font-medium">Show yours here</span>
                <span className="text-small text-muted-foreground">
                  {designs.length > 0 ? 'Send us a design you made' : 'You could be the first'}
                </span>
              </Link>
            </li>
          )}
        </ul>
      )}
      {hasMore && (
        <button
          type="button"
          disabled={work === 'more'}
          onClick={() => void more()}
          className={styles.showMore}
        >
          {work === 'more' ? 'Loading…' : 'Show more'}
        </button>
      )}
      <p role="alert" className={styles.problem}>
        {work === 'failed' && 'The next ones didn’t load. Please try again.'}
      </p>
    </section>
  );
}
