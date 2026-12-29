import { useState } from 'react';
import { DemoStage, demoPictures, RangeSetting } from '@/registry/demo-kit';
import { StandingCards } from './standing-cards.component';
import { standingCardsMeta } from './standing-cards.meta';

export function StandingCardsDemo() {
  const [count, setCount] = useState(9);
  const [gap, setGap] = useState(0.52);
  const [push, setPush] = useState(1);
  const [rest, setRest] = useState(1.4);
  return (
    <DemoStage
      fill
      name={standingCardsMeta.name}
      tryOut="press"
      settings={
        <>
          <RangeSetting
            label="Cards"
            min={3}
            max={9}
            step={1}
            unit=""
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Gap"
            min={0.3}
            max={0.8}
            step={0.02}
            unit=""
            value={gap}
            onChange={setGap}
          />
          <RangeSetting
            label="Push"
            min={0}
            max={3}
            step={0.1}
            unit="×"
            value={push}
            onChange={setPush}
          />
          <RangeSetting
            label="Rest"
            min={0.2}
            max={4}
            step={0.2}
            unit="s"
            value={rest}
            onChange={setRest}
          />
        </>
      }
    >
      <StandingCards
        label="Posters"
        cards={demoPictures.slice(0, count)}
        gap={gap}
        push={push}
        rest={rest}
        className="size-full"
      />
    </DemoStage>
  );
}
