import type { AgentIdentity } from '@/registry/core/agent-status';
import { MOMENTS, pixelsOf, ROWS } from './agent-crew.logic';
import { agentCrewStyles as styles } from './agent-crew.styles';

const STEP = 8;
const SIDE = 5.5;
const board = Array.from({ length: MOMENTS * ROWS }, (_, index) => ({
  column: index % MOMENTS,
  row: Math.floor(index / MOMENTS),
}));

/** Who was at work when. The sentence next to it says what matters now, so this is only for the eye. */
export function CrewStrip({
  history,
  people,
}: {
  history: readonly (readonly string[])[];
  people: readonly AgentIdentity[];
}) {
  const colors = new Map(people.map(({ id, color }) => [id, color]));
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${MOMENTS * STEP - (STEP - SIDE)} ${ROWS * STEP - (STEP - SIDE)}`}
      className={styles.board}
    >
      {board.map(({ column, row }) => (
        <rect
          key={`${column}-${row}`}
          x={column * STEP}
          y={row * STEP}
          width={SIDE}
          height={SIDE}
          rx="1.2"
          className={styles.off}
        />
      ))}
      {pixelsOf(history).map(({ column, row, id }) => (
        <rect
          key={`${column}-${row}`}
          data-pixel={id}
          x={column * STEP}
          y={row * STEP}
          width={SIDE}
          height={SIDE}
          rx="1.2"
          fill={colors.get(id)}
        />
      ))}
    </svg>
  );
}
