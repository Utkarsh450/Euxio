import type { ReactNode } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignFaceProps {
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
  children: ReactNode;
}

/** The picture fills the whole card. Glass lies over its lower part, where the text is. */
export function DesignFace({ picture, over, children }: DesignFaceProps) {
  return (
    <>
      <span className={styles.frame}>
        {picture}
        {over}
      </span>
      <span aria-hidden className={styles.room} />
      <div className={styles.body}>{children}</div>
    </>
  );
}
