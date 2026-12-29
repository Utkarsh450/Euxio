import { ArrowUpRight, Eye, Heart, Image } from 'lucide-react';
import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { DesignFace } from './design-face.component';
import { DesignVideo } from './design-video.component';
import { placeLabel } from './inspirations.place';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignPreviewProps {
  title: string;
  by: string;
  /** The address of a picture, or null before one is chosen. */
  picture: string | null;
  video?: string | null;
  /** Where to find who made it. */
  link?: string | null;
}

/** How a design will look on the website. What is still missing shows as an empty bar. */
export function DesignPreview({ title, by, picture, video, link }: DesignPreviewProps) {
  const wantsCalm = useReducedMotion();
  return (
    <div className={styles.card}>
      <DesignFace
        picture={
          <>
            {picture ? (
              <img alt="" src={picture} className={styles.picture} />
            ) : (
              <span className={styles.letter}>
                <Image className="size-6 opacity-50" />
              </span>
            )}
            {video && !wantsCalm && <DesignVideo key={video} src={video} />}
          </>
        }
        over={
          <span className={`${styles.corner} ${styles.counts} absolute!`}>
            <span className={styles.views}>
              <Eye className={styles.countIcon} />0
            </span>
            <span className={styles.views}>
              <Heart className={styles.countIcon} />0
            </span>
          </span>
        }
      >
        <div className={styles.foot}>
          <div className="min-w-0">
            <p className={styles.name}>
              {title.trim() || <span className={`${styles.softBar} h-5 w-32`} />}
            </p>
            <p className={styles.by}>
              {by.trim() ? `By ${by.trim()}` : <span className={`${styles.softBar} h-3 w-24`} />}
            </p>
          </div>
          {link && (
            <span className={styles.visit}>
              {placeLabel(link)}
              <ArrowUpRight className={styles.arrow} />
            </span>
          )}
        </div>
      </DesignFace>
    </div>
  );
}
