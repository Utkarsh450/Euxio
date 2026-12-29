import { ArrowUpRight, Eye, Heart, Image } from 'lucide-react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignPreviewProps {
  title: string;
  idea: string;
  by: string;
  /** The address of a picture, or null before one is chosen. */
  picture: string | null;
}

/** How a design will look on the website. What is still missing shows as an empty bar. */
export function DesignPreview({ title, idea, by, picture }: DesignPreviewProps) {
  return (
    <div className={styles.card}>
      <div className={styles.frame}>
        {picture ? (
          <img alt="" src={picture} className={styles.picture} />
        ) : (
          <span className={styles.letter}>
            <Image className="size-6 opacity-50" />
          </span>
        )}
      </div>
      <div className={styles.cardHead}>
        <span className={styles.name}>
          {title.trim() || <span className={`${styles.bar} h-4 w-32`} />}
        </span>
        <ArrowUpRight className={styles.arrow} />
      </div>
      <p className={styles.idea}>{idea.trim() || <span className={`${styles.bar} h-3 w-48`} />}</p>
      <div className={styles.foot}>
        <span className={styles.by}>
          {by.trim() ? `By ${by.trim()}` : <span className={`${styles.bar} h-3 w-20`} />}
        </span>
        <span className={styles.counts}>
          <span className={styles.views}>
            <Eye className={styles.countIcon} />0
          </span>
          <span className={styles.views}>
            <Heart className={styles.countIcon} />0
          </span>
        </span>
      </div>
    </div>
  );
}
