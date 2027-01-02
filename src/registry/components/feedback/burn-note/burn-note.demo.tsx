import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { BurnNote } from './burn-note.component';
import { burnNoteMeta } from './burn-note.meta';

export function BurnNoteDemo() {
  const [seconds, setSeconds] = useState(9);
  const [round, setRound] = useState(0);
  const [isOver, setIsOver] = useState(false);
  return (
    <DemoStage
      name={burnNoteMeta.name}
      settings={
        <RangeSetting
          label="Burns for"
          min={4}
          max={20}
          step={1}
          unit=" s"
          value={seconds}
          onChange={setSeconds}
        />
      }
    >
      <div className="flex w-full flex-col items-center gap-10 pt-14">
        <BurnNote
          key={`${round}-${seconds}`}
          duration={seconds}
          onUndo={() => setIsOver(true)}
          onGone={() => setIsOver(true)}
        >
          Trip to Porto deleted
        </BurnNote>
        <button
          type="button"
          onClick={() => {
            setRound(round + 1);
            setIsOver(false);
          }}
          className={`h-10 cursor-pointer rounded-full bg-foreground px-4.5 text-sm font-medium text-background transition active:scale-97 ${isOver ? '' : 'invisible'}`}
        >
          Delete again
        </button>
      </div>
    </DemoStage>
  );
}
