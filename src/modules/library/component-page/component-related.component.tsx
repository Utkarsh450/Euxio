import { Link } from 'react-router';
import { componentPath, preloadDemo, relatedTo, type Kind } from '@/modules/library/showcase';
import { PreviewPicture } from '@/shared/ui/preview-picture';
import { componentPageStyles as styles } from './component-page.styles';

/** A few components about the same topic, with their pictures. */
export function ComponentRelated({ slug, kind }: { slug: string; kind: Kind }) {
  return (
    <ul className={styles.related}>
      {relatedTo(slug, 3).map((item) => (
        <li key={item.slug}>
          <Link
            to={componentPath(item.slug, kind)}
            onPointerEnter={() => preloadDemo(item.slug)}
            onFocus={() => preloadDemo(item.slug)}
            className={styles.relatedLink}
          >
            <span className={styles.relatedFrame}>
              <PreviewPicture slug={item.slug} className={styles.relatedPicture} />
            </span>
            <span className={styles.relatedWords}>
              <span className={styles.relatedName}>{item.name}</span>
              <span className={styles.relatedText}>{item.description}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
