import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { PaperMarbling } from './paper-marbling.component';
import { paperMarblingMeta } from './paper-marbling.meta';

const palettes = [
  {
    value: 'bazaar',
    label: 'Bazaar',
    color: 'linear-gradient(135deg,#1f3f77,#f4ead8,#e2553d)',
    colors: ['#1f3f77', '#f4ead8', '#e2553d', '#f2b84b', '#2e8f8a', '#f7d9cf'],
  },
  {
    value: 'peony',
    label: 'Peony',
    color: 'linear-gradient(135deg,#d6336c,#ffe3ec,#7048e8)',
    colors: ['#d6336c', '#ffe3ec', '#7048e8', '#ffa8c5', '#4c1d6b', '#ffd8a8'],
  },
  {
    value: 'lagoon',
    label: 'Lagoon',
    color: 'linear-gradient(135deg,#0b7285,#e3fafc,#1c4e9c)',
    colors: ['#0b7285', '#e3fafc', '#1c4e9c', '#66d9c6', '#ffd43b', '#a5d8ff'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function PaperMarblingDemo() {
  const [palette, setPalette] = useState<Palette>(palettes[0].value);
  const [size, setSize] = useState(1);
  const [comb, setComb] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={paperMarblingMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Paint" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Drops"
            min={0.6}
            max={1.6}
            step={0.1}
            unit="×"
            value={size}
            onChange={setSize}
          />
          <RangeSetting
            label="Comb"
            min={0}
            max={1.5}
            step={0.1}
            unit="×"
            value={comb}
            onChange={setComb}
          />
        </>
      }
    >
      <PaperMarbling colors={look.colors} size={size} comb={comb} className="size-full">
        <BackdropWords title="One of a kind" text="Move to comb, click to drop, hold for rings" />
      </PaperMarbling>
    </DemoStage>
  );
}
