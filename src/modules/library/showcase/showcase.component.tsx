import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { CopyInstall } from '@/modules/library/install';
import { SeasonCap } from '@/modules/marketing/seasons';
import { SectionHeader } from '@/shared/ui/section-header';
import { ShowcaseFeaturedDemo } from './showcase-featured-demo.component';
import { featuredItems, isWide } from './showcase.featured';
import { hasSnow, rowSpan } from './showcase.layout';
import { kindPath, libraryItems } from './showcase.library';
import { showcaseStyles as styles } from './showcase.styles';

/** Our favorites. The whole library is on the components page. */
export function Showcase() {
  return (
    <section id="showcase" aria-labelledby="showcase-title" className={styles.root}>
      <SectionHeader
        id="showcase-title"
        lines={['Small components,', 'finished to the last state']}
        text="Twenty favorites, all live. Click, drag and type to try them, then copy one command to add one to your project. The code is yours to change."
      />
      <ul className={styles.grid}>
        {featuredItems.map(({ slug, name, description, height }, index) => (
          <li
            key={slug}
            id={slug}
            style={{ gridRowEnd: `span ${rowSpan(height)}` }}
            className={isWide(slug) ? `${styles.item} ${styles.wide}` : styles.item}
          >
            {hasSnow(index) && <SeasonCap />}
            <ShowcaseFeaturedDemo slug={slug} name={name} />
            <div className={styles.caption}>
              <div className={styles.text}>
                <h3 className={styles.name}>{name}</h3>
                <p title={description} className={styles.description}>
                  {description}
                </p>
              </div>
              <CopyInstall slug={slug} name={name} />
            </div>
          </li>
        ))}
      </ul>
      <Link to={kindPath('all')} className={styles.more}>
        Browse all {libraryItems.length} components
        <ArrowRight aria-hidden className={styles.moreIcon} />
      </Link>
    </section>
  );
}
