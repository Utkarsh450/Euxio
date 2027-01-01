import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { CohortChart } from './cohort-chart.component';
import { cohortChartMeta } from './cohort-chart.meta';

const cohorts = [
  { id: 'jan', label: 'January', size: 1240, values: [58, 46, 39, 34, 31, 29] },
  { id: 'feb', label: 'February', size: 1410, values: [61, 49, 42, 37, 34] },
  { id: 'mar', label: 'March', size: 1385, values: [60, 51, 45, 41] },
  { id: 'apr', label: 'April', size: 1602, values: [66, 56, 50] },
  { id: 'may', label: 'May', size: 1544, values: [70, 61] },
  { id: 'jun', label: 'June', size: 1718, values: [74] },
];

export function CohortChartDemo() {
  const [rows, setRows] = useState(cohorts.length);
  return (
    <DemoStage
      name={cohortChartMeta.name}
      settings={
        <RangeSetting label="Months" min={2} max={cohorts.length} value={rows} onChange={setRows} />
      }
    >
      <CohortChart label="Who is still here" cohorts={cohorts.slice(0, rows)} />
    </DemoStage>
  );
}
