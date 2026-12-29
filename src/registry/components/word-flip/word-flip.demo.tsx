import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { WordFlip } from './word-flip.component';
import { wordFlipMeta } from './word-flip.meta';

const words = ['faster', 'calmer', 'together', 'on time'];

export function WordFlipDemo() {
  const [playing, setPlaying] = useState(true);
  const [every, setEvery] = useState(2.2);
  return (
    <DemoStage
      name={wordFlipMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <RangeSetting
          label="Seconds each"
          min={1}
          max={4}
          step={0.2}
          unit="s"
          value={every}
          onChange={setEvery}
        />
      }
    >
      <p className="text-3xl leading-normal font-semibold tracking-tight @2xl:text-7xl">
        Ship <WordFlip words={words} every={every} paused={!playing} />
      </p>
    </DemoStage>
  );
}
