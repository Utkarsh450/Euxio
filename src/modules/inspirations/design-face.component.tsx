import type { ReactNode } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignFaceProps {
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
  children: ReactNode;
}

/** The picture melts into the color of the card, where the text is. */
export function DesignFace({ picture, over, children }: DesignFaceProps) {
  return (
    <>
      <span className={styles.frame}>
        {picture}
        {over}
      </span>
      <span aria-hidden className={styles.line} />
      <div className={styles.body}>{children}</div>
    </>
  );
}
