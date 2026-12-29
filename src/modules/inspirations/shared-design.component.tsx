import { CommunityCard } from './community-card.component';
import { inspirationsStyles as styles } from './inspirations.styles';
import { useSharedDesign } from './shared-design.hook';

/** What a shared link leads to, above everything else. */
export function SharedDesign() {
  const design = useSharedDesign();
  if (!design) return null;
  return (
    <section aria-label="Shared with you" className={styles.group}>
      <h2 className={styles.groupTitle}>Shared with you</h2>
      {design === 'gone' ? (
        <p className={styles.trouble}>This design is no longer here. These are.</p>
      ) : (
        <ul className={styles.grid}>
          <CommunityCard design={design} />
        </ul>
      )}
    </section>
  );
}
