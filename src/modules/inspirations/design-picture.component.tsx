import { useState } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

/** A picture that someone sent. When it can't be loaded, the first letter of the design stands in. */
export function DesignPicture({
  src,
  title,
  alt = '',
}: {
  src: string;
  title: string;
  alt?: string;
}) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  if (state === 'failed') {
    return (
      <span
        {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
        className={styles.letter}
      >
        {title.trim().charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      // It may have arrived before React did.
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0) setState('ready');
      }}
      alt={alt}
      src={src}
      width={640}
      height={400}
      loading="lazy"
      decoding="async"
      data-loading={state === 'loading' || undefined}
      onLoad={() => setState('ready')}
      onError={() => setState('failed')}
      className={`${styles.picture} ${styles.waiting}`}
    />
  );
}
