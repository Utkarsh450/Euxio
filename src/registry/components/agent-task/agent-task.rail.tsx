import { motion } from 'motion/react';
import { laneX, linkPath, ROW } from './agent-task.logic';
import { agentTaskStyles as styles } from './agent-task.styles';

/** The line beside the subtasks. After a retry the old lane fades out and a new one grows. */
export function TaskRail({ lanes, color }: { lanes: readonly number[]; color: string }) {
  return (
    <svg
      aria-hidden
      width={48}
      height={lanes.length * ROW}
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      className={styles.rail}
    >
      {lanes.slice(1).map((lane, row) => {
        const from = lanes[row] ?? 0;
        const branches = from !== lane;
        const x = laneX(from);
        const y = row * ROW + ROW / 2 + 6;
        return (
          // oxlint-disable-next-line react/no-array-index-key -- a row of the line has no other name
          <g key={`${row}-${from}-${lane}`}>
            <motion.path
              data-link={branches ? 'branch' : 'straight'}
              d={linkPath(row, from, lane)}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.28, delay: row * 0.05, ease: 'easeOut' }}
            />
            {branches && (
              <motion.path
                d={`M${x} ${y}v10`}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0.3 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
