import type { Season } from '@/shared/lib/season';
import { motifs, pathOf, places } from './sale.motifs';
import { saleStyles as styles } from './sale.styles';

/** Snowflakes, petals, sunlight or leaves at both ends of the strip. The words stay free. */
export function SaleScene({ season }: { season: Season }) {
  const { shapes, colors } = motifs[season];
  return (['left', 'right'] as const).map((side) => (
    <span key={side} aria-hidden data-side={side} className={styles.scene}>
      {places.map(({ shape, x, y, size, turn, opacity }) => {
        const motif = shapes[shape];
        const [width, height] = [motif[0]?.length ?? 0, motif.length];
        return (
          <svg
            key={x}
            viewBox={`0 0 ${width} ${height}`}
            width={(size * width) / height}
            height={size}
            shapeRendering="geometricPrecision"
            className={styles.motif}
            style={{ [side]: `${x}%`, top: `${y}%`, rotate: `${turn}deg`, opacity }}
          >
            <path d={pathOf(motif, 'x')} fill={colors[0]} />
            <path d={pathOf(motif, 'o')} fill={colors[1]} />
          </svg>
        );
      })}
    </span>
  ));
}
