import { useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { PictureDrop } from './picture-drop.component';
import { pictureDropMeta } from './picture-drop.meta';
import type { ArrivalName, DroppedPicture } from './picture-drop.types';

const arrivals = [
  { value: 'pixels', label: 'Pixels' },
  { value: 'ink', label: 'Ink' },
  { value: 'weave', label: 'Weave' },
  { value: 'ripple', label: 'Ripple' },
  { value: 'mosaic', label: 'Mosaic' },
] as const;

const picks = [
  { src: '/art/dunes.webp', alt: 'Slow dunes' },
  { src: '/art/bloom.webp', alt: 'Soft star' },
  { src: '/art/peak.webp', alt: 'Pink peak' },
  { src: '/art/photo-front.webp', alt: 'Tulip field' },
] as const;

export function PictureDropDemo() {
  const [arrival, setArrival] = useState<ArrivalName>('pixels');
  const [value, setValue] = useState<DroppedPicture | null>(null);
  return (
    <DemoStage
      name={pictureDropMeta.name}
      settings={
        <ChoiceSetting label="Arrival" options={arrivals} value={arrival} onChange={setArrival} />
      }
    >
      <PictureDrop
        label="Cover"
        value={value}
        onValueChange={setValue}
        arrival={arrival}
        picks={picks}
      />
    </DemoStage>
  );
}
