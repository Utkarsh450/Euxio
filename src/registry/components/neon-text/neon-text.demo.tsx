import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { NeonText } from './neon-text.component';
import { neonTextMeta } from './neon-text.meta';

const palettes = [
  {
    value: 'diner',
    label: 'Diner',
    color: 'linear-gradient(90deg,#ff2e88 50%,#22d3ff 50%)',
    colors: ['#ff2e88', '#22d3ff'],
  },
  {
    value: 'arcade',
    label: 'Arcade',
    color: 'linear-gradient(90deg,#8b5cff 50%,#3dff9e 50%)',
    colors: ['#8b5cff', '#3dff9e'],
  },
  {
    value: 'amber',
    label: 'Amber',
    color: 'linear-gradient(90deg,#ff9d2e 50%,#ff4b3e 50%)',
    colors: ['#ff9d2e', '#ff4b3e'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];
const contacts = [
  { value: 'bad', label: 'Flickers' },
  { value: 'good', label: 'Steady' },
] as const;

export function NeonTextDemo() {
  const [palette, setPalette] = useState<Palette>('diner');
  const [glow, setGlow] = useState(1);
  const [contact, setContact] = useState<(typeof contacts)[number]['value']>('bad');
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={neonTextMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Glow"
            min={0.3}
            max={2}
            step={0.1}
            unit="×"
            value={glow}
            onChange={setGlow}
          />
          <ChoiceSetting label="Contact" options={contacts} value={contact} onChange={setContact} />
        </>
      }
    >
      <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#1c1a2b,#0a0911_75%)]">
        <p className="text-center text-6xl leading-[1.05] font-light tracking-[-0.02em] @2xl:text-9xl">
          <NeonText text="Open late" colors={look.colors} glow={glow} flicker={contact === 'bad'} />
        </p>
      </div>
    </DemoStage>
  );
}
