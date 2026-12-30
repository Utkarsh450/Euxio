import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { SankeyChart } from './sankey-chart.component';
import { sankeyChartMeta } from './sankey-chart.meta';

const sources = [
  { id: 'search', label: 'Search', color: '#4d7cdc' },
  { id: 'social', label: 'Social', color: '#EC4899' },
  { id: 'email', label: 'Email', color: '#F59E0B' },
  { id: 'direct', label: 'Direct', color: '#10B981' },
];
const targets = [
  { id: 'bought', label: 'Bought' },
  { id: 'cart', label: 'Left a cart' },
  { id: 'saved', label: 'Saved it' },
  { id: 'browsed', label: 'Only looked' },
];
/* For each source: bought, left a cart, saved, only looked. */
const weeks = {
  'This week': [
    [620, 340, 210, 480],
    [180, 260, 390, 520],
    [410, 120, 90, 80],
    [360, 140, 110, 190],
  ],
  'Last week': [
    [410, 380, 160, 690],
    [320, 180, 240, 260],
    [190, 210, 150, 240],
    [450, 90, 60, 120],
  ],
} as const;
type WeekName = keyof typeof weeks;
const names: readonly WeekName[] = ['This week', 'Last week'];

export function SankeyChartDemo() {
  const [week, setWeek] = useState<WeekName>('This week');
  const flows = weeks[week].flatMap((row, from) =>
    row.map((value, to) => ({ from: sources[from]?.id ?? '', to: targets[to]?.id ?? '', value })),
  );
  return (
    <DemoStage
      name={sankeyChartMeta.name}
      settings={
        <label className={setting.row}>
          Show
          <select
            value={week}
            onChange={(event) =>
              setWeek(names.find((name) => name === event.target.value) ?? 'This week')
            }
            className={setting.select}
          >
            {names.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      }
    >
      <SankeyChart
        label="Visitors"
        sources={sources}
        targets={targets}
        flows={flows}
        format={(value) => value.toLocaleString('en-US')}
      />
    </DemoStage>
  );
}
