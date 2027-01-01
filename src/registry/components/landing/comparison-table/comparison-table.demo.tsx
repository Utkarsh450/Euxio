import { useState } from 'react';
import { DemoStage, SwitchSetting } from '@/registry/demo-kit';
import { ComparisonTable } from './comparison-table.component';
import { comparisonTableMeta } from './comparison-table.meta';

/** Three ways to get bread. */
const columns = [
  { id: 'us', name: 'Our bakery', note: '$6 a loaf' },
  { id: 'shop', name: 'Supermarket', note: '$3 a loaf' },
  { id: 'self', name: 'Do it yourself', note: '$2 and a day' },
];
const rows = [
  { id: 'fresh', label: 'Baked today', values: { us: true, shop: false, self: true } },
  { id: 'open', label: 'Open at six', values: { us: true, shop: false, self: false } },
  { id: 'sliced', label: 'Sliced for you', values: { us: true, shop: true, self: false } },
  { id: 'eat', label: 'You can eat it', values: { us: true, shop: true, self: true } },
  { id: 'wait', label: 'Time it takes', values: { us: '2 min', shop: '15 min', self: '14 h' } },
];

export function ComparisonTableDemo() {
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  return (
    <DemoStage
      name={comparisonTableMeta.name}
      settings={
        <SwitchSetting
          label="Only differences"
          checked={onlyDifferences}
          onChange={setOnlyDifferences}
        />
      }
    >
      <div className="max-h-full w-full max-w-2xl overflow-y-auto p-1">
        <ComparisonTable
          caption="Our bakery compared with a supermarket and baking yourself"
          columns={columns}
          rows={rows}
          onlyDifferences={onlyDifferences}
        />
      </div>
    </DemoStage>
  );
}
