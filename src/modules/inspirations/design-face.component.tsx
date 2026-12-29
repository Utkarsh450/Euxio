import type { ReactNode } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignFaceProps {
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
  /** Shows all of it, whatever its shape. Without this it fills its place. */
  whole?: boolean;
  children: ReactNode;
}

/** The picture, and below it the text, on the same picture out of focus. */
export function DesignFace({ picture, over, whole = false, children }: DesignFaceProps) {
  return (
    <>
      <span aria-hidden className={styles.mist}>
        {picture}
      </span>
      <span className={whole ? `${styles.frame} ${styles.whole}` : styles.frame}>
        {picture}
        {over}
      </span>
      <div className={styles.body}>{children}</div>
    </>
  );
}
