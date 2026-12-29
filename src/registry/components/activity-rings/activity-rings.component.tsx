import { useId, useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { partOf, radiusOf, summaryOf } from './activity-rings.math';
import { Ring } from './activity-rings.ring';
import { activityRingsStyles as styles } from './activity-rings.styles';
import type { ActivityRingsProps } from './activity-rings.types';
import { Week } from './activity-rings.week';

const thickness = 8.6;
const format = (value: number) => value.toLocaleString('en-US');

export function ActivityRings({
  label,
  goals,
  days,
  defaultDayId,
  className,
  ...props
}: ActivityRingsProps) {
  const id = useId();
  const [dayId, setDayId] = useState(defaultDayId);
  const [pinned, setPinned] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const day = days.find((one) => one.id === dayId) ?? days.at(-1);
  const active = pointed ?? pinned;
  const summary = summaryOf(goals, day, active);

  return (
    <section {...props} aria-labelledby={id} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <p id={id} className={styles.label}>
          {label}
        </p>
        <span className={styles.dayName}>{day?.name}</span>
      </div>
      <div className={styles.body}>
        <div className={styles.rings}>
          <svg aria-hidden viewBox="0 0 100 100" className={styles.svg}>
            {goals.map((goal, index) => (
              <g
                key={goal.id}
                data-ring={goal.id}
                onPointerEnter={() => setPointed(goal.id)}
                onPointerLeave={() => setPointed(null)}
                className={cn(styles.ring, active !== null && active !== goal.id && styles.faded)}
              >
                <Ring
                  part={partOf(goal, day)}
                  radius={radiusOf(index, thickness, 1.8)}
                  thickness={thickness}
                  color={goal.color}
                />
              </g>
            ))}
          </svg>
          <p className={styles.middle}>
            <span className={styles.percent}>
              <RollingNumber value={summary.percent} />%
            </span>
            <span className={styles.caption}>{summary.text}</span>
          </p>
        </div>
        <ul className={styles.goals}>
          {goals.map((goal) => (
            <li key={goal.id}>
              <button
                type="button"
                aria-pressed={pinned === goal.id}
                onClick={() => setPinned(pinned === goal.id ? null : goal.id)}
                onPointerEnter={() => setPointed(goal.id)}
                onPointerLeave={() => setPointed(null)}
                className={styles.goal}
              >
                <span className={styles.goalName}>
                  <span
                    aria-hidden
                    style={{ backgroundColor: goal.color }}
                    className={styles.dot}
                  />
                  {goal.label}
                </span>
                <span className={styles.amount}>
                  <RollingNumber value={day?.values[goal.id] ?? 0} format={format} />
                  <span className={styles.of}>
                    {' '}
                    / {format(goal.goal)} {goal.unit}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Week goals={goals} days={days} chosenId={day?.id} onChoose={setDayId} />
    </section>
  );
}
