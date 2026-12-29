import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { StreakGrid } from './streak-grid.component';
import { streakGridMeta } from './streak-grid.meta';

/** Looks random, but is the same every time, so the page does not change while it loads. */
const start = Array.from({ length: 119 }, (_, day) => {
  const count = (day * 7 + ((day * day) % 11)) % 9;
  return day > 95 ? 1 + (count % 7) : Math.max(0, count - 3);
});

export function StreakGridDemo() {
  const [today, setToday] = useState(1);
  return (
    <WidgetStage
      name={streakGridMeta.name}
      size="wide"
      every={2000}
      onTick={() => setToday((today % 9) + 1)}
    >
      {(tone) => (
        <StreakGrid
          tone={tone}
          label="Shipping streak"
          unit="commits"
          days={[...start.slice(0, -1), today]}
        />
      )}
    </WidgetStage>
  );
}
