import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { DesignCounts } from './design-counts.component';
import { DesignFace } from './design-face.component';
import { placeLabel } from './inspirations.place';
import { inspirationsStyles as styles } from './inspirations.styles';
import { countWhenSeen } from './inspirations.views';

interface DesignCardProps {
  slug: string;
  title: string;
  /** Without one, the card leads to its maker, if we know where. */
  url: string | null;
  /** Stands below the name when nobody is named as the maker. */
  idea: string | null;
  /** Who made it, and where to find them. */
  by?: string;
  byUrl?: string | null;
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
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
  over,
  onHover,
  children,
}: DesignCardProps) {
  const card = useRef<HTMLLIElement>(null);
  useEffect(() => (card.current ? countWhenSeen(card.current, slug) : undefined), [slug]);
  const hover = (isOver: boolean) => (event: PointerEvent) => {
    if (event.pointerType === 'mouse') onHover?.(isOver);
  };
  const goal = url ?? byUrl;
  return (
    <li
      ref={card}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
      className={styles.card}
    >
      <DesignFace
        picture={picture}
        over={
          <>
            <div className={styles.corner}>
              <DesignCounts slug={slug} title={title} />
            </div>
            {over}
          </>
        }
      >
        <div className={styles.foot}>
          <div className="min-w-0">
            <p className={styles.name}>{title}</p>
            <p className={styles.by}>{by ? `By ${by}` : idea}</p>
          </div>
          {goal && (
            <a href={goal} target="_blank" rel="noreferrer nofollow ugc" className={styles.visit}>
              <span>
                <span className="sr-only">{title}: </span>
                {url ? 'Visit' : placeLabel(goal)}
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
              <ArrowUpRight aria-hidden className={styles.arrow} />
            </a>
          )}
        </div>
        {children}
      </DesignFace>
    </li>
  );
}
