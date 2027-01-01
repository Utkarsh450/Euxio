import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { componentPath, neighbours, preloadDemo, type Kind } from '@/modules/library/showcase';
import { componentPageStyles as styles } from './component-page.styles';

/** Two small arrows beside the name, to look through the library without the list. */
export function ComponentSteps({ slug, kind }: { slug: string; kind: Kind }) {
  const { previous, next } = neighbours(kind, slug);
  const steps = [
    { label: 'Back to', item: previous, Icon: ArrowLeft },
    { label: 'On to', item: next, Icon: ArrowRight },
  ];
  return steps.map(
    ({ label, item, Icon }) =>
      item && (
        <Link
          key={label}
          to={componentPath(item.slug, kind)}
          aria-label={`${label} ${item.name}`}
          title={item.name}
          onPointerEnter={() => preloadDemo(item.slug)}
          onFocus={() => preloadDemo(item.slug)}
          className={styles.step}
        >
          <Icon aria-hidden className={styles.stepIcon} />
        </Link>
      ),
  );
}
