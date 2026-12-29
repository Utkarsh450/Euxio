import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { takesDesigns } from '@/shared/config/design-uploads';
import { CommunityCard } from './community-card.component';
import { DesignEditorSlot } from './design-editor.slot';
import { teamSites } from './inspirations.content';
import { useInspirations } from './inspirations.hook';
import { useInspirationsStore } from './inspirations.store';
import { inspirationsStyles as styles } from './inspirations.styles';
import { TeamCard } from './team-card.component';

/** Two full rows on most screens. */
const SHOWN = 6;
/** Those that something here started from come first: their picture says the most. */
const picks = teamSites.filter(({ made }) => made).concat(teamSites.filter(({ made }) => !made));

/** A few designs for the home page: the newest that people sent, then our own picks. */
export function InspirationalTab() {
  useInspirations();
  const designs = useInspirationsStore((state) => state.designs).slice(0, SHOWN);
  return (
    <div>
      <DesignEditorSlot />
      <ul className={styles.tabGrid}>
        {designs.map((design) => (
          <CommunityCard key={design.slug} design={design} />
        ))}
        {picks.slice(0, SHOWN - designs.length).map((site) => (
          <TeamCard key={site.slug} site={site} />
        ))}
      </ul>
      <div className={styles.tabActions}>
        <Link to="/inspirational" className={styles.more}>
          See all designs
          <ArrowRight aria-hidden className="size-4" />
        </Link>
        {takesDesigns && (
          <Link to="/request" className={styles.quiet}>
            Show yours here
          </Link>
        )}
      </div>
    </div>
  );
}
