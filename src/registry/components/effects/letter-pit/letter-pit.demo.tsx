import { useRef, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { LetterPit } from './letter-pit.component';
import { letterPitMeta } from './letter-pit.meta';
import type { LetterPitActions } from './letter-pit.types';

export function LetterPitDemo() {
  const pit = useRef<LetterPitActions>(null);
  const [gravity, setGravity] = useState(1);
  const [bounce, setBounce] = useState(0.45);
  return (
    <DemoStage
      fill
      name={letterPitMeta.name}
      settings={
        <>
          <RangeSetting
            label="Gravity"
            min={0}
            max={2}
            step={0.1}
            unit="×"
            value={gravity}
            onChange={setGravity}
          />
          <RangeSetting
            label="Bounce"
            min={0}
            max={0.9}
            step={0.05}
            unit=""
            value={bounce}
            onChange={setBounce}
          />
        </>
      }
    >
      <div className="relative size-full">
        <LetterPit
          text="Play with me now"
          gravity={gravity}
          bounce={bounce}
          actionsRef={pit}
          className="size-full text-3xl @2xl:text-6xl"
        />
        <button
          type="button"
          onClick={() => pit.current?.shake()}
          className="absolute top-4 left-1/2 min-h-11 -translate-x-1/2 cursor-pointer rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground transition active:scale-97 @2xl:top-6"
        >
          Shake
        </button>
      </div>
    </DemoStage>
  );
}
