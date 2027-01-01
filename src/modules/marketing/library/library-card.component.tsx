import type { ReactNode } from 'react';
import { SeasonCap } from '@/modules/marketing/seasons';
import { libraryStyles as styles } from './library.styles';

interface LibraryCardProps {
  title: string;
  text: string;
  className: string;
  /** The lower cards are shorter. */
  small?: boolean;
  /** In winter, snow settles on this card. */
  snow?: boolean;
  children: ReactNode;
}

export function LibraryCard({
  title,
  text,
  className,
  small = false,
  snow = false,
  children,
}: LibraryCardProps) {
  return (
    <li className={`group ${styles.card} ${className}`}>
      {snow && <SeasonCap />}
      <div className={small ? styles.figureSmall : styles.figure}>{children}</div>
      <div className={styles.caption}>
        <h3 className={styles.cardTitle}>{title}</h3>
        <p className={styles.cardText}>{text}</p>
      </div>
    </li>
  );
}
