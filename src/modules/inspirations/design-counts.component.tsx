import { Eye, Heart } from 'lucide-react';
import { useState } from 'react';
import { apiUrl, useIsLoggedIn, useOpenLogin } from '@/modules/account';
import { toggleLike } from './inspirations.like';
import { useInspirationsStore } from './inspirations.store';
import { inspirationsStyles as styles } from './inspirations.styles';

const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const people = (count: number) => (count === 1 ? '1 person' : `${count} people`);

/** How often a design was seen, and how many people like it. */
export function DesignCounts({ slug, title }: { slug: string; title: string }) {
  const counts = useInspirationsStore((state) => state.counts[slug]);
  const failed = useInspirationsStore((state) => state.countsFailed);
  const liked = useInspirationsStore((state) => state.liked.includes(slug));
  const isLoggedIn = useIsLoggedIn();
  const openLogin = useOpenLogin();
  const [unsaved, setUnsaved] = useState(false);
  // This copy of the website has no server that counts.
  if (!apiUrl) return null;

  async function press() {
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    setUnsaved(false);
    setUnsaved(!(await toggleLike(slug)));
  }

  return (
    <div className={styles.counts}>
      {!counts && !failed && (
        <span
          aria-hidden
          className={`${styles.softBar} mx-1.5 h-3 w-9 motion-safe:animate-pulse`}
        />
      )}
      {counts && (
        <span title="Counted once a day for each visitor" className={styles.views}>
          <Eye aria-hidden className={styles.countIcon} />
          <span aria-hidden>{short.format(counts.views)}</span>
          <span className="sr-only">
            Seen {counts.views === 1 ? 'once' : `${counts.views} times`}
          </span>
        </span>
      )}
      <button
        type="button"
        aria-pressed={liked}
        title={counts && `Liked by ${people(counts.likes)}`}
        onClick={() => void press()}
        className={styles.like}
      >
        <Heart aria-hidden className={styles.heart} />
        <span className="sr-only">Like {title}</span>
        {counts && <span>{short.format(counts.likes)}</span>}
      </button>
      <span role="alert" className={unsaved ? styles.failed : 'sr-only'}>
        {unsaved && 'Not saved. Try again.'}
      </span>
    </div>
  );
}
