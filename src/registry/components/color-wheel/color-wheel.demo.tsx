import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { ColorWheel } from './color-wheel.component';
import { colorWheelMeta } from './color-wheel.meta';

const starts = [
  { name: 'Violet', hex: '#7C5CFF' },
  { name: 'Coral', hex: '#FF6B57' },
  { name: 'Mint', hex: '#2FD6A3' },
  { name: 'Sky', hex: '#38A8FF' },
];

export function ColorWheelDemo() {
  const [color, setColor] = useState('#7C5CFF');
  return (
    <DemoStage
      name={colorWheelMeta.name}
      settings={
        <label className={setting.row}>
          Jump to
          <select
            value={starts.find(({ hex }) => hex === color)?.hex ?? ''}
            onChange={(event) => setColor(event.target.value)}
            className={setting.select}
          >
            <option value="" disabled>
              Your own
            </option>
            {starts.map(({ name, hex }) => (
              <option key={hex} value={hex}>
                {name}
              </option>
            ))}
          </select>
        </label>
      }
    >
      <ColorWheel label="Brand color" value={color} onValueChange={setColor} />
    </DemoStage>
  );
}
