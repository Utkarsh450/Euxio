import { useState } from 'react';
import { DemoStage, SelectSetting } from '@/registry/demo-kit';
import { PixelYear } from './pixel-year.component';
import { pixelYearMeta } from './pixel-year.meta';
import { island } from './pixel-year.months';

const options = island.map(({ name }, value) => ({ value, label: name }));

export function PixelYearDemo() {
  const [month, setMonth] = useState(3);
  return (
    <DemoStage
      name={pixelYearMeta.name}
      settings={<SelectSetting label="Month" options={options} value={month} onChange={setMonth} />}
    >
      <PixelYear value={month} onValueChange={setMonth} label="Month on the island" />
    </DemoStage>
  );
}
