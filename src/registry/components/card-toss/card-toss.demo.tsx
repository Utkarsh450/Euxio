import { useState } from 'react';
import { DemoStage, demoPictures, RangeSetting } from '@/registry/demo-kit';
import { CardToss } from './card-toss.component';
import { cardTossMeta } from './card-toss.meta';

export function CardTossDemo() {
  const [playing, setPlaying] = useState(false);
  const [height, setHeight] = useState(0.95);
  const [flips, setFlips] = useState(1);
  return (
    <DemoStage
      fill
      name={cardTossMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <RangeSetting
            label="Height"
            min={0.4}
            max={1.3}
            step={0.1}
            unit=""
            value={height}
            onChange={setHeight}
          />
          <RangeSetting
            label="Flips"
            min={0}
            max={3}
            step={1}
            unit=""
            value={flips}
            onChange={setFlips}
          />
        </>
      }
    >
      <CardToss
        label="Pictures"
        cards={demoPictures}
        playing={playing}
        height={height}
        flips={flips}
        className="size-full"
      />
    </DemoStage>
  );
}
