import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { componentPath, neighbours, preloadDemo, type Kind } from '@/modules/library/showcase';
import { componentPageStyles as styles } from './component-page.styles';

/** The components before and after this one, in the order of the side navigation. */
export function ComponentNext({ slug, kind }: { slug: string; kind: Kind }) {
  const { previous, next } = neighbours(kind, slug);
  const links = [
    { label: 'Previous', item: previous, Icon: ArrowLeft, side: '' },
    { label: 'Next', item: next, Icon: ArrowRight, side: styles.nextRight },
  ];
  return (
    <nav aria-label="More components" className={styles.next}>
      {links.map(
        ({ label, item, Icon, side }) =>
          item && (
            <Link
              key={label}
              to={componentPath(item.slug, kind)}
              onPointerEnter={() => preloadDemo(item.slug)}
              onFocus={() => preloadDemo(item.slug)}
              className={`${styles.nextLink} ${side}`}
            >
              <Icon aria-hidden className={styles.nextIcon} />
              <span>
                <span className={styles.nextLabel}>{label}</span>
                <span className={styles.nextName}>{item.name}</span>
              </span>
            </Link>
          ),
      )}
    </nav>
  );
}
