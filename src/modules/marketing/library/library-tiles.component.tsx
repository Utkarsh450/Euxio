import type { ReactNode } from 'react';
import { deal } from './library.previews';
import { libraryStyles as styles } from './library.styles';

interface LibraryTilesProps {
  /** Nine tiles: three columns of three, dealt out like cards. */
  children: readonly ReactNode[];
}

/** Three uneven columns that hang from the top edge and slide down while you point at the card. */
export function LibraryTiles({ children }: LibraryTilesProps) {
  return (
    <div aria-hidden className={styles.tiles}>
      {deal(children, 3).map((column, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- the columns never change places
        <div key={index} className="min-w-0">
          <div className={index === 1 ? styles.tilesMiddle : styles.tilesOuter}>{column}</div>
        </div>
      ))}
    </div>
  );
}
