import { useState } from 'react';
import { demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { PictureTrail } from './picture-trail.component';
import { pictureTrailMeta } from './picture-trail.meta';

const pictures = demoPictures.map(({ src }) => src);

export function PictureTrailDemo() {
  const [gap, setGap] = useState(74);
  const [size, setSize] = useState(140);
  return (
    <DemoStage
      name={pictureTrailMeta.name}
      settings={
        <>
          <RangeSetting
            label="Gap"
            min={40}
            max={160}
            step={2}
            unit="px"
            value={gap}
            onChange={setGap}
          />
          <RangeSetting
            label="Size"
            min={80}
            max={220}
            step={10}
            unit="px"
            value={size}
            onChange={setSize}
          />
        </>
      }
    >
      <PictureTrail
        pictures={pictures}
        gap={gap}
        size={size}
        className="grid size-full min-h-64 place-items-center rounded-2xl bg-background"
      >
        <p className="pointer-events-none max-w-[12ch] text-center text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-white mix-blend-difference @2xl:text-6xl">
          Made by hand, seen by many
        </p>
      </PictureTrail>
    </DemoStage>
  );
}
