import type { ReactNode } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignFaceProps {
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
  children: ReactNode;
}

/**
 * The picture melts into the lower part of the card. The colors there are the same picture again,
 * large and out of focus, so they always match, whatever people send.
 */
export function DesignFace({ picture, over, children }: DesignFaceProps) {
  return (
    <>
      <span aria-hidden className={styles.mist}>
        {picture}
      </span>
      <span className={styles.frame}>
        {picture}
        {over}
      </span>
      <span aria-hidden className={styles.line} />
      <div className={styles.body}>{children}</div>
    </>
  );
}
