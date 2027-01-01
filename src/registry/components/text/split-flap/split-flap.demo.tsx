import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SplitFlap } from './split-flap.component';
import { splitFlapMeta } from './split-flap.meta';

const boards = {
  trains: ['LISBON  09:40', 'OSLO    10:05', 'KYOTO   11:20'],
  launch: ['WE ARE LIVE', 'VERSION 2.0', 'COME ON IN!'],
  cafe: ['FLAT WHITE 4', 'CORTADO    3', 'OAT + 0.50'],
} as const;
const options = [
  { value: 'trains', label: 'Trains' },
  { value: 'launch', label: 'Launch' },
  { value: 'cafe', label: 'Café' },
] as const;

export function SplitFlapDemo() {
  const [board, setBoard] = useState<keyof typeof boards>('trains');
  const [pace, setPace] = useState(0.09);
  return (
    <DemoStage
      name={splitFlapMeta.name}
      settings={
        <>
          <ChoiceSetting label="Board" options={options} value={board} onChange={setBoard} />
          <RangeSetting
            label="One flip"
            min={0.05}
            max={0.25}
            step={0.01}
            unit="s"
            value={pace}
            onChange={setPace}
          />
        </>
      }
    >
      <div className="flex flex-col items-center gap-5">
        <SplitFlap
          lines={boards[board]}
          columns={13}
          pace={pace}
          className="text-[clamp(0.85rem,4.2cqw,2.1rem)]"
        />
        <button
          type="button"
          onClick={() => {
            const names = options.map(({ value }) => value);
            setBoard(names[(names.indexOf(board) + 1) % names.length] ?? 'trains');
          }}
          className="inline-flex h-11 cursor-pointer items-center rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Next board
        </button>
      </div>
    </DemoStage>
  );
}
