import { useMemo, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { CatchChart } from './catch-chart.component';
import { makeOrders } from './catch-chart.demo.data';
import { catchChartMeta } from './catch-chart.meta';

const views = [
  { key: 'city', name: 'City' },
  { key: 'meal', name: 'Meal' },
];
const noun = ['order', 'orders'] as const;
const inMinutes = (value: number) => `${value} min`;
const inDollars = (value: number) => `$${value}`;

export function CatchChartDemo() {
  const [count, setCount] = useState(420);
  const points = useMemo(() => makeOrders(count), [count]);
  return (
    <DemoStage
      name={catchChartMeta.name}
      settings={
        <RangeSetting
          label="Orders"
          min={60}
          max={900}
          step={60}
          value={count}
          onChange={setCount}
        />
      }
    >
      <CatchChart
        key={count}
        title="Which orders took too long?"
        noun={noun}
        points={points}
        views={views}
        xLabel="delivery time"
        yLabel="order value"
        formatX={inMinutes}
        formatY={inDollars}
      />
    </DemoStage>
  );
}
