import { useState } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

/** Loads and plays while it is on the page, over the picture, which stays until the video moves. */
export function DesignVideo({ src, onFail }: { src: string; onFail?: () => void }) {
  const [moves, setMoves] = useState(false);
  return (
    <video
      aria-hidden
      autoPlay
      loop
      muted
      playsInline
      tabIndex={-1}
      src={src}
      data-loading={!moves || undefined}
      onPlaying={() => setMoves(true)}
      onError={onFail}
      className={`${styles.video} ${styles.waiting}`}
    />
  );
}
