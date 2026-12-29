import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { DesignCounts } from './design-counts.component';
import { inspirationsStyles as styles } from './inspirations.styles';
import { countWhenSeen } from './inspirations.views';

interface DesignCardProps {
  slug: string;
  title: string;
  /** Without one, the card leads nowhere. */
  url: string | null;
  idea: string | null;
  /** Who made it, and where to find them. */
  by?: string;
  byUrl?: string | null;
  picture: ReactNode;
  /** A button on the picture. Only for cards without an address: a link can't hold a button. */
  control?: ReactNode;
  /** A mouse came or left. Fingers don't count. */
  onHover?: (isOver: boolean) => void;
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
  control,
  onHover,
  children,
}: DesignCardProps) {
  const card = useRef<HTMLLIElement>(null);
  useEffect(() => (card.current ? countWhenSeen(card.current, slug) : undefined), [slug]);
  const hover = (isOver: boolean) => (event: PointerEvent) => {
    if (event.pointerType === 'mouse') onHover?.(isOver);
  };
  const maker = byUrl ? (
    <a href={byUrl} target="_blank" rel="noreferrer nofollow ugc" className={styles.byLink}>
      <span className="truncate">By {by}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <span className={styles.by}>{by ? `By ${by}` : 'Our pick'}</span>
  );
  return (
    <li
      ref={card}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
      className={styles.card}
    >
      {url ? (
        <a href={url} target="_blank" rel="noreferrer nofollow ugc" className={styles.link}>
          <span className={styles.frame}>{picture}</span>
          <span className={styles.cardHead}>
            <span className={styles.name}>{title}</span>
            <ArrowUpRight aria-hidden className={styles.arrow} />
          </span>
          {idea && <span className={styles.idea}>{idea}</span>}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : (
        <div className={`${styles.frame} ${styles.tall}`}>
          {picture}
          {control}
        </div>
      )}
      {children}
      <div className={styles.foot}>
        {url ? (
          maker
        ) : (
          <div className={styles.credit}>
            <span className={styles.name}>{title}</span>
            {maker}
          </div>
        )}
        <DesignCounts slug={slug} title={title} />
      </div>
    </li>
  );
}
