import { useState } from 'react';
import { DemoStage, SwitchSetting } from '@/registry/demo-kit';
import { ModelPicker } from './model-picker.component';
import { modelPickerMeta } from './model-picker.meta';

/** Made-up models, so nothing here goes out of date. */
const models = [
  {
    id: 'sprint',
    name: 'Sprint',
    text: 'Short answers and sorting.',
    speed: 5,
    skill: 2,
    price: '$0.20 / 1M',
  },
  {
    id: 'daily',
    name: 'Daily',
    text: 'Writing, code and most of the day.',
    speed: 4,
    skill: 4,
    price: '$3 / 1M',
  },
  {
    id: 'deep',
    name: 'Deep',
    text: 'Long plans and hard problems.',
    speed: 2,
    skill: 5,
    price: '$15 / 1M',
  },
];

export function ModelPickerDemo() {
  const [value, setValue] = useState('daily');
  const [locked, setLocked] = useState(false);
  return (
    <DemoStage
      name={modelPickerMeta.name}
      settings={
        <SwitchSetting
          label="Lock the deep one"
          checked={locked}
          onChange={(next) => {
            setLocked(next);
            if (next && value === 'deep') setValue('daily');
          }}
        />
      }
    >
      <ModelPicker
        models={models.map((model) =>
          locked && model.id === 'deep' ? { ...model, locked: 'Part of the Team plan.' } : model,
        )}
        value={value}
        onValueChange={setValue}
      />
    </DemoStage>
  );
}
