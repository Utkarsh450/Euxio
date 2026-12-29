import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { CopyInstall } from '@/modules/install';
import { SeasonCap } from '@/modules/seasons';
import { SectionHeader } from '@/shared/ui/section-header';
import { ShowcaseSidebar } from './showcase-sidebar.component';
import { ShowcaseDemo } from './showcase-demo.component';
import { featuredIn } from './showcase.featured';
import { useShowcaseGroup } from './showcase.hook';
import { hasSnow, rowSpan } from './showcase.layout';
import { kindPath, ofKind } from './showcase.library';
import { showcaseStyles as styles } from './showcase.styles';

interface ShowcaseProps {
  /** What the Inspirational tab shows. It comes from another part of the website. */
  inspirational: ReactNode;
}

/** A few favorites of each type. The whole library is on the components page. */
export function Showcase({ inspirational }: ShowcaseProps) {
  const { group, top } = useShowcaseGroup();
  const items = featuredIn(group);

  return (
    <section id="showcase" aria-labelledby="showcase-title" className={styles.root}>
      <SectionHeader
        id="showcase-title"
        lines={['Small components,', 'finished to the last state']}
        text="A few favorites, all live. Click, drag and type to try them, then copy one command to add one to your project. The code is yours to change."
      />
      <div ref={top} className={styles.layout}>
        <ShowcaseSidebar active={group} />
        <output className="sr-only">
          {group === 'inspirational'
            ? 'Inspirational designs shown'
            : `${items.length} ${group} shown`}
        </output>
        {group === 'inspirational' ? (
          inspirational
        ) : (
          <div>
            <ul className={styles.grid}>
              {items.map(({ slug, name, description, height }, index) => (
                <li
                  key={slug}
                  id={slug}
                  style={{ gridRowEnd: `span ${rowSpan(height)}` }}
                  className={styles.item}
                >
                  {hasSnow(index) && <SeasonCap />}
                  <div className={styles.demo}>
                    <ShowcaseDemo slug={slug} name={name} />
                  </div>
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
            <Link to={kindPath(group)} className={styles.more}>
              Browse all {ofKind(group).length} {group}
              <ArrowRight aria-hidden className={styles.moreIcon} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
