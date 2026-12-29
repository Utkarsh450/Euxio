import { Link } from 'react-router';
import { apiUrl } from '@/modules/account';
import { takesDesigns } from '@/shared/config/design-uploads';
import { CommunityDesigns } from './community-designs.component';
import { DesignEditorSlot } from './design-editor.slot';
import { inspirationGroups } from './inspirations.content';
import { useInspirations } from './inspirations.hook';
import { inspirationsStyles as styles } from './inspirations.styles';
import { SharedDesign } from './shared-design.component';
import { TeamCard } from './team-card.component';

const showsCommunity = apiUrl !== '' && takesDesigns;

export function Inspirations() {
  const community = useInspirations();
  return (
    <>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>Inspirational</h1>
          <p className={styles.lead}>
            Good design in one place: {takesDesigns && 'what people sent us, '}the sites we learn
            from, and what we built after each. They are not partners, and each one is worth a
            visit.
          </p>
        </div>
        {takesDesigns && (
          <Link to="/request" className={styles.suggest}>
            Request a design
          </Link>
        )}
      </header>
      <DesignEditorSlot />
      {showsCommunity && <SharedDesign />}
      {showsCommunity && <CommunityDesigns {...community} />}
      {inspirationGroups.map(({ title, sites }) => (
        <section key={title} aria-label={title} className={styles.group}>
          <h2 className={styles.groupTitle}>{title}</h2>
          <ul className={styles.grid}>
            {sites.map((site) => (
              <TeamCard key={site.slug} site={site} withMade />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
