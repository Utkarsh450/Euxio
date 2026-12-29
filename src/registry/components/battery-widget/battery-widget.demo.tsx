import { useState } from 'react';
import { demoSettingStyles as setting, WidgetStage } from '@/registry/demo-kit';
import { BatteryWidget } from './battery-widget.component';
import { batteryWidgetMeta } from './battery-widget.meta';

export function BatteryWidgetDemo() {
  const [level, setLevel] = useState(62);
  const [charging, setCharging] = useState(true);
  return (
    <WidgetStage
      name={batteryWidgetMeta.name}
      size="small"
      tone="paper"
      every={900}
      onTick={() => {
        if (charging) setLevel(level >= 100 ? 12 : Math.min(100, level + 2));
        else setLevel(level <= 5 ? 90 : level - 3);
      }}
      settings={
        <label className={setting.row}>
          Charging
          <input
            type="checkbox"
            checked={charging}
            onChange={(event) => setCharging(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      {(tone) => (
        <BatteryWidget
          tone={tone}
          level={level}
          charging={charging}
          note={
            charging
              ? `Full in ${Math.ceil((100 - level) / 1.6)} min`
              : `About ${Math.max(1, Math.round(level / 9))} h left`
          }
        />
      )}
    </WidgetStage>
  );
}
