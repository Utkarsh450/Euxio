import { Link } from 'react-router';
import {
  componentPath,
  newestRound,
  preloadDemo,
  type Kind,
  type ShowcaseItem,
} from '@/modules/library/showcase';
import { PreviewPicture } from '@/shared/ui/preview-picture';
import { catalogStyles as styles } from './catalog.styles';

interface CatalogTopicProps {
  /** The part of the address that leads here. */
  id: string;
  label: string;
  text: string;
  items: readonly ShowcaseItem[];
  kind: Kind;
}

/** One category: what it is for, and a picture of everything in it. */
export function CatalogTopic({ id, label, text, items, kind }: CatalogTopicProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.topic}>
      <div className={styles.head}>
        <h2 id={`${id}-title`} className={styles.name}>
          {label}
        </h2>
        <span className={styles.count}>{items.length}</span>
        <p className={styles.about}>{text}</p>
      </div>
      <ul className={styles.grid}>
        {items.map(({ slug, name, description, round }) => (
          <li key={slug}>
            <Link
              to={componentPath(slug, kind)}
              onPointerEnter={() => preloadDemo(slug)}
              onFocus={() => preloadDemo(slug)}
              className={styles.card}
            >
              <span className={styles.frame}>
                <PreviewPicture slug={slug} className={styles.picture} />
              </span>
              <span className={styles.words}>
                <span className={styles.cardName}>
                  <span className="truncate">{name}</span>{' '}
                  {round === newestRound && <span className={styles.fresh}>New</span>}
                </span>
                <span className={styles.text}>{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
