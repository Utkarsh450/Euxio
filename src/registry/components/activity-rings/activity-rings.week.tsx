import { partOf, radiusOf } from './activity-rings.math';
import { activityRingsStyles as styles } from './activity-rings.styles';
import type { ActivityDay, ActivityGoal } from './activity-rings.types';

interface WeekProps {
  goals: readonly ActivityGoal[];
  days: readonly ActivityDay[];
  chosenId: string | undefined;
  onChoose: (id: string) => void;
}

/** Every day as a small picture of its rings. */
export function Week({ goals, days, chosenId, onChoose }: WeekProps) {
  return (
    <fieldset aria-label="Days" className={styles.week}>
      {days.map((day) => (
        <button
          key={day.id}
          type="button"
          aria-pressed={day.id === chosenId}
          onClick={() => onChoose(day.id)}
          className={styles.day}
        >
          <svg aria-hidden viewBox="0 0 100 100" className={styles.mini}>
            {goals.map((goal, index) => (
              <g key={goal.id} fill="none" stroke={goal.color} strokeWidth={13}>
                <circle cx={50} cy={50} r={radiusOf(index, 13, 3)} className={styles.track} />
                <circle
                  cx={50}
                  cy={50}
                  r={radiusOf(index, 13, 3)}
                  pathLength={1}
                  strokeDasharray={`${Math.min(1, partOf(goal, day))} 2`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </g>
            ))}
          </svg>
          <span aria-hidden>{day.name.slice(0, 1)}</span>
          <span className="sr-only">{day.name}</span>
        </button>
      ))}
    </fieldset>
  );
}
