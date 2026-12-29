import { Eye, Heart, Image } from 'lucide-react';
import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { DesignVideo } from './design-video.component';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignPreviewProps {
  title: string;
  by: string;
  /** The address of a picture, or null before one is chosen. */
  picture: string | null;
  video?: string | null;
}

/** How a design will look on the website. What is still missing shows as an empty bar. */
export function DesignPreview({ title, by, picture, video }: DesignPreviewProps) {
  const wantsCalm = useReducedMotion();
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
        {video && !wantsCalm && <DesignVideo key={video} src={video} />}
      </div>
      <div className={styles.foot}>
        <span className={styles.credit}>
          <span className={styles.name}>
            {title.trim() || <span className={`${styles.bar} h-4 w-32`} />}
          </span>
          <span className={styles.by}>
            {by.trim() ? `By ${by.trim()}` : <span className={`${styles.bar} h-3 w-20`} />}
          </span>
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
