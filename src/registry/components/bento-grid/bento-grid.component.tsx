import { useState, type CSSProperties } from 'react';
import { cn } from '@/registry/core/utils';
import { bentoLayout, placeStyle, rowsFor } from './bento-grid.layout';
import { bentoGridStyles as styles } from './bento-grid.styles';
import type { BentoGridProps } from './bento-grid.types';

const NARROW = 2;
const WIDE = 3;

/** One tile is always large. Choosing another one swaps them, and every tile finds a new place. */
export function BentoGrid({
  tiles,
  openId,
  defaultOpenId,
  onOpenChange,
  className,
  style,
  ...props
}: BentoGridProps) {
  const [own, setOwn] = useState(defaultOpenId ?? tiles[0]?.id);
  const shown = openId ?? own;
  const open = Math.max(
    0,
    tiles.findIndex((tile) => tile.id === shown),
  );
  const narrow = bentoLayout(tiles.length, NARROW, open);
  const wide = bentoLayout(tiles.length, WIDE, open);
  const rows = { narrow: rowsFor(tiles.length, NARROW), wide: rowsFor(tiles.length, WIDE) };

  function choose(next: string) {
    if (next === tiles[open]?.id) return;
    setOwn(next);
    onOpenChange?.(next);
  }

  return (
    <div className={styles.frame}>
      <ul
        {...props}
        style={
          { '--narrow-rows': rows.narrow, '--wide-rows': rows.wide, ...style } as CSSProperties
        }
        className={cn(styles.root, className)}
      >
        {tiles.map((tile, index) => {
          const [small, large] = [narrow[index], wide[index]];
          if (!small || !large) return null;
          const isOpen = index === open;
          return (
            <li
              key={tile.id}
              style={{
                ...placeStyle(small, NARROW, rows.narrow, 'narrow'),
                ...placeStyle(large, WIDE, rows.wide, 'wide'),
              }}
              className={cn(styles.tile, styles.narrow, styles.wide, tile.className)}
            >
              {tile.art && (
                <div aria-hidden className={styles.art}>
                  {tile.art}
                </div>
              )}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => choose(tile.id)}
                className={styles.button}
              >
                <span className={styles.title}>{tile.title}</span>{' '}
                {tile.text && (
                  <span aria-hidden={!isOpen} className={styles.more}>
                    <span className={styles.text}>
                      <span className="block pt-1.5">{tile.text}</span>
                    </span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
