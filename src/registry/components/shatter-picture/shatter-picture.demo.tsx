import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ShatterPicture } from './shatter-picture.component';
import { shatterPictureMeta } from './shatter-picture.meta';

const pictures = [
  { value: 'peak', label: 'Peak', alt: 'A pink mountain' },
  { value: 'dunes', label: 'Dunes', alt: 'Colorful paper hills' },
  { value: 'bloom', label: 'Bloom', alt: 'A star of colorful threads' },
] as const;
type Picture = (typeof pictures)[number]['value'];

export function ShatterPictureDemo() {
  const [name, setName] = useState<Picture>('peak');
  const [force, setForce] = useState(1);
  const [mend, setMend] = useState(1.1);
  const picture = pictures.find(({ value }) => value === name) ?? pictures[0];
  return (
    <DemoStage
      name={shatterPictureMeta.name}
      tryOut="press"
      settings={
        <>
          <ChoiceSetting label="Picture" options={pictures} value={name} onChange={setName} />
          <RangeSetting
            label="Force"
            min={0.3}
            max={2}
            step={0.1}
            unit="×"
            value={force}
            onChange={setForce}
          />
          <RangeSetting
            label="Mends after"
            min={0}
            max={5}
            step={0.1}
            unit=" s"
            value={mend}
            onChange={setMend}
          />
        </>
      }
    >
      <ShatterPicture
        src={`/art/${picture.value}.webp`}
        alt={picture.alt}
        force={force}
        mend={mend}
        className="aspect-4/3 w-52 @2xl:w-sm"
      />
    </DemoStage>
  );
}
