import { hues } from '@/registry/core/hues';
import { columnsOf, heightOf, ROWS } from './live-runs.list';
import { liveRunsStyles as styles } from './live-runs.styles';

export type PulseTone = 'live' | 'waiting' | 'over' | 'stuck';
const colors: Readonly<Record<PulseTone, string>> = {
  live: hues.blue,
  waiting: hues.amber,
  over: 'currentColor',
  stuck: hues.red,
};
const COLUMNS = 22;
const PIXEL = 3;
const CELL = 4;

/** How busy a run was lately, drawn in pixels. A flat line means that nothing happens. */
export function Pulse({ values, tone }: { values: readonly number[]; tone: PulseTone }) {
  const color = colors[tone];
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${COLUMNS * CELL - 1} ${ROWS * CELL - 1}`}
      fill={color}
      className={styles.pulse}
    >
      {columnsOf(values, COLUMNS).flatMap((value, column) =>
        Array.from({ length: ROWS }, (_, row) => {
          const isOn = value !== null && ROWS - row <= heightOf(value);
          // Older moments fade, so the eye goes to what is new.
          const age =
            tone === 'live' || tone === 'waiting' ? 0.35 + (column / (COLUMNS - 1)) * 0.65 : 0.5;
          return (
            <rect
              key={`${column} ${row}`}
              x={column * CELL}
              y={row * CELL}
              width={PIXEL}
              height={PIXEL}
              rx="0.5"
              opacity={isOn ? age : 0.09}
            />
          );
        }),
      )}
    </svg>
  );
}
