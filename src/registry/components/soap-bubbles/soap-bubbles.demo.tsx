import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SoapBubbles } from './soap-bubbles.component';
import { soapBubblesMeta } from './soap-bubbles.meta';

const palettes = [
  {
    value: 'rainbow',
    label: 'Rainbow',
    color: 'linear-gradient(135deg,#ff6ac1,#ffc857,#5ff0c0,#4db5ff)',
    colors: ['#ff6ac1', '#ffc857', '#5ff0c0', '#4db5ff', '#a68bff'],
  },
  {
    value: 'sky',
    label: 'Sky',
    color: 'linear-gradient(135deg,#38bdf8,#818cf8,#2dd4bf)',
    colors: ['#38bdf8', '#818cf8', '#2dd4bf'],
  },
  {
    value: 'peach',
    label: 'Peach',
    color: 'linear-gradient(135deg,#ff8a5c,#ff5c8a,#ffc46b)',
    colors: ['#ff8a5c', '#ff5c8a', '#ffc46b'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function SoapBubblesDemo() {
  const [palette, setPalette] = useState<Palette>('rainbow');
  const [count, setCount] = useState(22);
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={soapBubblesMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Bubbles"
            min={0}
            max={60}
            step={1}
            unit=""
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Size"
            min={0.5}
            max={2}
            step={0.1}
            unit="×"
            value={size}
            onChange={setSize}
          />
          <RangeSetting
            label="Speed"
            min={0}
            max={4}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <SoapBubbles
        colors={look.colors}
        count={count}
        size={size}
        speed={speed}
        className="size-full"
      >
        <BackdropWords
          title="Pop one"
          text="Click a bubble, or hold beside them to blow your own"
        />
      </SoapBubbles>
    </DemoStage>
  );
}
