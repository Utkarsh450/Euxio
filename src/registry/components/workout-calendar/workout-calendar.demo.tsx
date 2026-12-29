import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { WorkoutCalendar } from './workout-calendar.component';
import { workoutCalendarMeta } from './workout-calendar.meta';

export function WorkoutCalendarDemo() {
  const [done, setDone] = useState([1, 3, 4, 7, 8, 11, 13]);
  return (
    <WidgetStage name={workoutCalendarMeta.name} size="wide" tone="graphite">
      {(tone) => (
        <WorkoutCalendar
          tone={tone}
          title="Workout days"
          year={2027}
          month={1}
          today={14}
          done={done}
          onDoneChange={setDone}
        />
      )}
    </WidgetStage>
  );
}
