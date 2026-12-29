import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { DesignCounts } from './design-counts.component';
import { inspirationsStyles as styles } from './inspirations.styles';
import { countWhenSeen } from './inspirations.views';

interface DesignCardProps {
  slug: string;
  title: string;
  url: string;
  idea: string;
  /** Who made it, and where to find them. */
  by?: string;
  byUrl?: string | null;
  picture: ReactNode;
  /** More about it, below the text. */
  children?: ReactNode;
}

/** One design: a picture, where it lives, and how people like it. */
export function DesignCard({
  slug,
  title,
  url,
  idea,
  by,
  byUrl,
  picture,
  children,
}: DesignCardProps) {
  const card = useRef<HTMLLIElement>(null);
  useEffect(() => (card.current ? countWhenSeen(card.current, slug) : undefined), [slug]);
  return (
    <li ref={card} className={styles.card}>
      <a href={url} target="_blank" rel="noreferrer nofollow ugc" className={styles.link}>
        <span className={styles.frame}>{picture}</span>
        <span className={styles.cardHead}>
          <span className={styles.name}>{title}</span>
          <ArrowUpRight aria-hidden className={styles.arrow} />
        </span>
        <span className={styles.idea}>{idea}</span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      {children}
      <div className={styles.foot}>
        {byUrl ? (
          <a
            href={byUrl}
            target="_blank"
            rel="noreferrer nofollow ugc"
            className={`${styles.by} ${styles.byLink}`}
          >
            By {by}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <span className={styles.by}>{by ? `By ${by}` : 'Our pick'}</span>
        )}
        <DesignCounts slug={slug} title={title} />
      </div>
    </li>
  );
}
