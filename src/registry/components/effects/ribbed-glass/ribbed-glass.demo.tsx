import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { RibbedGlass } from './ribbed-glass.component';
import { ribbedGlassMeta } from './ribbed-glass.meta';

const pictures = [
  {
    value: 'tulip',
    label: 'Tulip',
    src: '/art/photo-front.webp',
    alt: 'An orange tulip before a blue sky',
  },
  { value: 'bloom', label: 'Star', src: '/art/bloom.webp', alt: 'A soft star of colored fur' },
  { value: 'flower', label: 'Flower', src: '/art/flower.webp', alt: 'A violet flower in the dark' },
] as const;
type Picture = (typeof pictures)[number]['value'];

export function RibbedGlassDemo() {
  const [picture, setPicture] = useState<Picture>('tulip');
  const [ribs, setRibs] = useState(22);
  const [bend, setBend] = useState(1);
  const [edge, setEdge] = useState(0.38);
  const shown = pictures.find(({ value }) => value === picture) ?? pictures[0];
  return (
    <DemoStage
      fill
      name={ribbedGlassMeta.name}
      tryOut="press"
      settings={
        <>
          <ChoiceSetting label="Picture" options={pictures} value={picture} onChange={setPicture} />
          <RangeSetting
            label="Ribs"
            min={6}
            max={60}
            step={1}
            unit=""
            value={ribs}
            onChange={setRibs}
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
          <RangeSetting
            label="Edge"
            min={0}
            max={1}
            step={0.02}
            unit=""
            value={edge}
            onChange={setEdge}
          />
        </>
      }
    >
      <RibbedGlass
        key={shown.value}
        src={shown.src}
        alt={shown.alt}
        ribs={ribs}
        bend={bend}
        edge={edge}
        className="size-full"
      />
    </DemoStage>
  );
}
