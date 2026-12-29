import { Link } from 'react-router';
import { componentPath, showcaseItems } from '@/modules/showcase';
import { PreviewPicture } from '@/shared/ui/preview-picture';
import { DesignCard } from './design-card.component';
import type { InspirationSite } from './inspirations.content';
import { inspirationsStyles as styles } from './inspirations.styles';

/** The picture is ours, never theirs: a component we built after the site, or our own art. */
function TeamPicture({ site }: { site: InspirationSite }) {
  const [first] = site.made ?? [];
  if (first) return <PreviewPicture slug={first} className={styles.picture} />;
  return (
    <img
      alt=""
      src={`/art/${site.art ?? 'dunes'}.webp`}
      width={624}
      height={800}
      loading="lazy"
      decoding="async"
      className={styles.picture}
    />
  );
}

interface TeamCardProps {
  site: InspirationSite;
  /** Also lists what we built with the idea. */
  withMade?: boolean;
}

/** A site we learn from. */
export function TeamCard({ site, withMade = false }: TeamCardProps) {
  const made = withMade ? showcaseItems.filter(({ slug }) => site.made?.includes(slug)) : [];
  return (
    <DesignCard
      slug={site.slug}
      title={site.name}
      url={site.url}
      idea={site.idea}
      picture={<TeamPicture site={site} />}
    >
      {made.length > 0 && (
        <ul aria-label={`Built here after ${site.name}`} className={styles.made}>
          {made.map(({ slug, name }) => (
            <li key={slug}>
              <Link to={componentPath(slug)} className={styles.chip}>
                {name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DesignCard>
  );
}
