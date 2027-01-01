import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { AreaChart } from './area-chart.component';
import { periods, visitors } from './area-chart.demo.data';
import { areaChartMeta } from './area-chart.meta';

export function AreaChartDemo() {
  const [days, setDays] = useState(30);
  const [both, setBoth] = useState(true);
  const { labels, series } = visitors(days);
  return (
    <DemoStage
      name={areaChartMeta.name}
      settings={
        <label className={setting.row}>
          Two curves
          <input
            type="checkbox"
            checked={both}
            onChange={(event) => setBoth(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <AreaChart
        label="Visitors"
        labels={labels}
        series={both ? series : series.slice(1)}
        className="max-w-md @2xl:max-w-2xl"
        action={
          <fieldset aria-label="Period" className="flex rounded-full bg-muted p-1 max-sm:hidden">
            {periods.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === days}
                onClick={() => setDays(value)}
                className="h-8 min-w-10 cursor-pointer rounded-full px-2.5 text-xs font-medium text-muted-foreground transition-colors aria-pressed:bg-card aria-pressed:text-card-foreground aria-pressed:shadow-sm"
              >
                {label}
              </button>
            ))}
          </fieldset>
        }
      />
    </DemoStage>
  );
}
