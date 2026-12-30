import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { PictureStrip } from './picture-strip.component';
import { pictureStripMeta } from './picture-strip.meta';

const places = [
  { id: 'peak', src: '/art/peak.webp', title: 'Pink peak', note: 'Three days on foot' },
  { id: 'tulip', src: '/art/photo-front.webp', title: 'Tulip field', note: 'Best in April' },
  { id: 'moon', src: '/art/photo-right.webp', title: 'Moon rocks', note: 'After sunset' },
  { id: 'dunes', src: '/art/dunes.webp', title: 'Slow dunes', note: 'Bring water' },
  { id: 'flower', src: '/art/flower.webp', title: 'Glass garden', note: 'Open all year' },
];

export function PictureStripDemo() {
  const [slant, setSlant] = useState(8);
  return (
    <DemoStage
      name={pictureStripMeta.name}
      settings={
        <RangeSetting
          label="Slant"
          min={0}
          max={14}
          step={1}
          unit="°"
          value={slant}
          onChange={setSlant}
        />
      }
    >
      <PictureStrip
        label="Places"
        pictures={places}
        defaultOpen={1}
        slant={slant}
        className="h-52 max-w-3xl @2xl:h-80"
      />
    </DemoStage>
  );
}
