import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DecodingText } from './decoding-text.component';
import { decodingTextMeta } from './decoding-text.meta';

const lines = ['Hello, world', 'Ready when you are', 'Access granted'];

export function DecodingTextDemo() {
  const [line, setLine] = useState(0);
  const [duration, setDuration] = useState(1.1);
  return (
    <DemoStage
      name={decodingTextMeta.name}
      settings={
        <RangeSetting
          label="Seconds"
          min={0.5}
          max={2.5}
          step={0.1}
          unit="s"
          value={duration}
          onChange={setDuration}
        />
      }
    >
      <div className="flex flex-col items-center gap-6 text-center @2xl:gap-10">
        <p className="text-2xl font-semibold tracking-tight @2xl:text-6xl">
          <DecodingText text={lines[line] ?? ''} duration={duration} />
        </p>
        <button
          type="button"
          onClick={() => setLine((line + 1) % lines.length)}
          className="min-h-11 cursor-pointer rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground transition active:scale-97"
        >
          Next line
        </button>
      </div>
    </DemoStage>
  );
}
