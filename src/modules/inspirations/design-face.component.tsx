import type { ReactNode } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignFaceProps {
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
  children: ReactNode;
}

/** The picture, and black glass over its lower part, where the text is. */
export function DesignFace({ picture, over, children }: DesignFaceProps) {
  return (
    <>
      <span aria-hidden className={styles.line} />
      <div className={styles.inner}>
        <span aria-hidden className={styles.mist}>
          {picture}
        </span>
        <span className={styles.frame}>
          {picture}
          {over}
        </span>
        <div className={styles.body}>{children}</div>
      </div>
    </>
  );
}
