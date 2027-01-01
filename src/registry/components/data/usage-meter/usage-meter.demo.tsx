import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { UsageMeter } from './usage-meter.component';
import { usageMeterMeta } from './usage-meter.meta';

const parts = [
  { id: 'chat', label: 'Chat', value: 98_400 },
  { id: 'files', label: 'Files', value: 41_200 },
  { id: 'tools', label: 'Tools', value: 14_800 },
  { id: 'rules', label: 'Rules', value: 6100 },
  { id: 'memory', label: 'Memory', value: 4500 },
];

export function UsageMeterDemo() {
  const [compacted, setCompacted] = useState(false);
  const [total, setTotal] = useState(200_000);
  return (
    <DemoStage
      enlarge="center"
      name={usageMeterMeta.name}
      settings={
        <label className={setting.row}>
          Limit
          <select
            value={total}
            onChange={(event) => setTotal(Number(event.target.value))}
            className={setting.select}
          >
            <option value={150_000}>150K</option>
            <option value={200_000}>200K</option>
            <option value={400_000}>400K</option>
          </select>
        </label>
      }
    >
      <UsageMeter
        label="Tokens used"
        parts={parts.map((part) =>
          compacted && part.id === 'chat' ? { ...part, value: 18_700 } : part,
        )}
        total={total}
        action={
          <button
            type="button"
            onClick={() => setCompacted(!compacted)}
            className="h-9 cursor-pointer rounded-full bg-foreground px-4 text-sm font-medium text-background transition-transform active:scale-95"
          >
            {compacted ? 'Undo' : 'Compact'}
          </button>
        }
      />
    </DemoStage>
  );
}
