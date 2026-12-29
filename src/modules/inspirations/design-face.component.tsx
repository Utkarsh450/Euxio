import type { ReactNode } from 'react';
import { inspirationsStyles as styles } from './inspirations.styles';

interface DesignFaceProps {
  picture: ReactNode;
  /** What moves or can be pressed on the picture. */
  over?: ReactNode;
  children: ReactNode;
}

/** The whole picture, with a strip of glass over its lower edge for the text. */
export function DesignFace({ picture, over, children }: DesignFaceProps) {
  return (
    <>
      <span className={styles.frame}>{picture}</span>
      {over}
      <div className={styles.body}>{children}</div>
    </>
  );
}
