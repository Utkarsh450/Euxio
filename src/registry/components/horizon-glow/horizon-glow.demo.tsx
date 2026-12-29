import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { HorizonGlow } from './horizon-glow.component';
import { horizonGlowMeta } from './horizon-glow.meta';

const palettes = [
  {
    value: 'dusk',
    label: 'Dusk',
    color: 'linear-gradient(135deg,#2f7bff,#8b5cff,#ff6a5c)',
    colors: ['#2f7bff', '#8b5cff', '#ff6a5c'],
  },
  {
    value: 'dawn',
    label: 'Dawn',
    color: 'linear-gradient(135deg,#ffab3d,#ff5c7a,#b14bff)',
    colors: ['#ffab3d', '#ff5c7a', '#b14bff'],
  },
  {
    value: 'polar',
    label: 'Polar',
    color: 'linear-gradient(135deg,#12c48b,#14b8d4,#3d7bff)',
    colors: ['#12c48b', '#14b8d4', '#3d7bff'],
  },
  {
    value: 'moon',
    label: 'Moon',
    color: 'linear-gradient(135deg,#7d8aa0,#a3b1c6,#7d8aa0)',
    colors: ['#7d8aa0', '#a3b1c6', '#7d8aa0'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function HorizonGlowDemo() {
  const [palette, setPalette] = useState<Palette>('dusk');
  const [speed, setSpeed] = useState(1);
  const [height, setHeight] = useState(0.42);
  const [glow, setGlow] = useState(1);
  const [bend, setBend] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={horizonGlowMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Speed"
            min={0}
            max={3}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
          <RangeSetting
            label="Height"
            min={0.2}
            max={0.7}
            step={0.02}
            unit=""
            value={height}
            onChange={setHeight}
          />
          <RangeSetting
            label="Glow"
            min={0.3}
            max={2}
            step={0.1}
            unit="×"
            value={glow}
            onChange={setGlow}
          />
          <RangeSetting
            label="Bend"
            min={0}
            max={2}
            step={0.1}
            unit="×"
            value={bend}
            onChange={setBend}
          />
        </>
      }
    >
      <HorizonGlow
        colors={look.colors}
        speed={speed}
        height={height}
        glow={glow}
        bend={bend}
        className="size-full"
      >
        <div className="flex flex-col items-center px-6 pt-[12%] text-center">
          <p className="text-3xl font-semibold tracking-[-0.035em] text-balance @2xl:text-6xl">
            First light
          </p>
          <p className="mt-1 text-sm font-medium text-balance text-muted-foreground @2xl:mt-3 @2xl:text-lg">
            Click for a wave, hold for a sunrise
          </p>
        </div>
      </HorizonGlow>
    </DemoStage>
  );
}
