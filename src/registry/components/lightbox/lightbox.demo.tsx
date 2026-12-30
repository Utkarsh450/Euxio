import { useState } from 'react';
import { demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Lightbox } from './lightbox.component';
import { lightboxMeta } from './lightbox.meta';

export function LightboxDemo() {
  const [count, setCount] = useState(6);
  return (
    <DemoStage
      name={lightboxMeta.name}
      settings={
        <RangeSetting label="Photos" min={3} max={9} step={1} value={count} onChange={setCount} />
      }
    >
      <Lightbox
        aria-label="Photos"
        pictures={demoPictures
          .slice(0, count)
          .map(({ id, src, label }) => ({ id, src, alt: label }))}
        className="w-full max-w-60 @2xl:max-w-sm"
      />
    </DemoStage>
  );
}
