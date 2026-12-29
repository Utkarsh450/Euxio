import { Pause, Pencil, Play } from 'lucide-react';
import { useState } from 'react';
import { useIsAdmin } from '@/modules/account';
import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { DesignCard } from './design-card.component';
import { DesignPicture } from './design-picture.component';
import { DesignVideo } from './design-video.component';
import { pictureUrl, videoUrl } from './inspirations.api';
import { useInspirationsStore } from './inspirations.store';
import { inspirationsStyles as styles } from './inspirations.styles';
import type { CommunityDesign } from './inspirations.types';

/** A design that someone asked us to show. A video plays under the mouse, or with its button. */
export function CommunityCard({ design }: { design: CommunityDesign }) {
  const { hasVideo, ...text } = design;
  const { slug, title } = design;
  const [playing, setPlaying] = useState(false);
  const wantsCalm = useReducedMotion();
  const isAdmin = useIsAdmin();
  const setEditing = useInspirationsStore((state) => state.setEditing);
  const Icon = playing ? Pause : Play;
  return (
    <DesignCard
      {...text}
      {...(hasVideo && !wantsCalm && { onHover: setPlaying })}
      picture={<DesignPicture src={pictureUrl(slug)} title={title} />}
      over={
        <>
          {isAdmin && (
            <button
              type="button"
              aria-label={`Edit ${title}`}
              aria-haspopup="dialog"
              onClick={() => setEditing(design)}
              className={styles.edit}
            >
              <span className={styles.playFace}>
                <Pencil aria-hidden className="size-3.5" />
              </span>
            </button>
          )}
          {hasVideo && (
            <>
              {playing && <DesignVideo src={videoUrl(slug)} onFail={() => setPlaying(false)} />}
              <button
                type="button"
                aria-label={`${playing ? 'Pause' : 'Play'} the video of ${title}`}
                onClick={() => setPlaying(!playing)}
                className={styles.play}
              >
                <span className={styles.playFace}>
                  <Icon aria-hidden className="size-3.5 fill-current" />
                </span>
              </button>
            </>
          )}
        </>
      }
    />
  );
}
