import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { playSound } from '@/registry/core/sound';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DotTree } from './dot-tree.component';
import { dotTreeMeta } from './dot-tree.meta';

const seasons = [
  { value: 'spring', label: 'Spring', color: '#f070a0' },
  { value: 'summer', label: 'Summer', color: '#38a64e' },
  { value: 'autumn', label: 'Autumn', color: '#e8701e' },
  { value: 'winter', label: 'Winter', color: '#a0c0e2' },
] as const;
const button =
  'flex size-12 cursor-pointer items-center justify-center rounded-full bg-foreground/7 outline-none transition duration-150 hover:bg-foreground/12 focus-visible:outline-2 focus-visible:outline-ring active:scale-94 disabled:cursor-default disabled:opacity-40 *:[svg]:size-5';
const GOAL = 20;

export function DotTreeDemo() {
  const [walks, setWalks] = useState(14);
  const [season, setSeason] = useState<(typeof seasons)[number]['value']>('spring');
  const [dotSize, setDotSize] = useState(6);
  const [seed, setSeed] = useState(7);
  const go = (by: number) => {
    playSound(by > 0 ? 'pop' : 'remove');
    setWalks((now) => Math.max(0, Math.min(GOAL, now + by)));
  };
  return (
    <DemoStage
      name={dotTreeMeta.name}
      settings={
        <>
          <ChoiceSetting label="Season" options={seasons} value={season} onChange={setSeason} />
          <RangeSetting
            label="Dot size"
            min={4}
            max={12}
            step={1}
            value={dotSize}
            onChange={setDotSize}
          />
          <RangeSetting label="Tree" min={1} max={12} step={1} value={seed} onChange={setSeed} />
        </>
      }
    >
      <div className="w-full max-w-104">
        <DotTree
          value={walks / GOAL}
          label="Walks this month"
          season={season}
          dotSize={dotSize}
          seed={seed}
          className="h-84"
        />
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            aria-label="One walk less"
            disabled={walks === 0}
            onClick={() => go(-1)}
            className={button}
          >
            <Minus aria-hidden />
          </button>
          <p className="text-center">
            <span className="block text-2xl font-semibold tracking-tight tabular-nums">
              <RollingNumber value={walks} /> / {GOAL}
            </span>
            <span className="text-sm text-muted-foreground">walks this month</span>
          </p>
          <button
            type="button"
            aria-label="One more walk"
            disabled={walks === GOAL}
            onClick={() => go(1)}
            className={button}
          >
            <Plus aria-hidden />
          </button>
        </div>
      </div>
    </DemoStage>
  );
}
