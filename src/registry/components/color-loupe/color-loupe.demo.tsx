import { useState } from 'react';
import { ChoiceSetting, DemoStage, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { ColorLoupe } from './color-loupe.component';
import { colorLoupeMeta } from './color-loupe.meta';

const pictures = [
  { value: 'bloom', label: 'Bloom' },
  { value: 'peak', label: 'Peak' },
  { value: 'dunes', label: 'Dunes' },
] as const;

export function ColorLoupeDemo() {
  const [picture, setPicture] = useState<(typeof pictures)[number]['value']>('dunes');
  const [colors, setColors] = useState<readonly string[]>(['#2F6F5E', '#E7A8B4', '#23395B']);
  const [pixels, setPixels] = useState(11);
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      soft
      name={colorLoupeMeta.name}
      settings={
        <>
          <ChoiceSetting label="Picture" options={pictures} value={picture} onChange={setPicture} />
          <RangeSetting
            label="Pixels across"
            note="Point at the picture"
            min={7}
            max={21}
            step={2}
            value={pixels}
            onChange={setPixels}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <ColorLoupe
        src={fails ? '/art/missing.webp' : `/art/${picture}.webp`}
        alt={pictures.find(({ value }) => value === picture)?.label ?? ''}
        colors={colors}
        onColorsChange={setColors}
        pixels={pixels}
        ratio={3 / 2}
        className="max-w-80"
      />
    </DemoStage>
  );
}
