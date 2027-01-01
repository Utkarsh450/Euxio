import { FlameIcon } from '@phosphor-icons/react/dist/csr/Flame';
import { useState } from 'react';
import { RangeSetting, WidgetStage } from '@/registry/demo-kit';
import { CalorieGauge } from './calorie-gauge.component';
import { calorieGaugeMeta } from './calorie-gauge.meta';

export function CalorieGaugeDemo() {
  const [value, setValue] = useState(1258);
  const [goal, setGoal] = useState(1600);
  return (
    <WidgetStage
      name={calorieGaugeMeta.name}
      size="small"
      tone="paper"
      every={1500}
      onTick={() => setValue(value >= goal ? 320 : value + 17)}
      settings={
        <RangeSetting
          label="Goal"
          min={800}
          max={2400}
          step={100}
          value={goal}
          onChange={setGoal}
        />
      }
    >
      {(tone) => (
        <CalorieGauge
          tone={tone}
          label="kcal burned"
          icon={<FlameIcon weight="fill" />}
          value={value}
          goal={goal}
        />
      )}
    </WidgetStage>
  );
}
