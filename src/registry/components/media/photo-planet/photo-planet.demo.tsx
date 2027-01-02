import { useState } from 'react';
import { demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { PhotoPlanet } from './photo-planet.component';
import { photoPlanetMeta } from './photo-planet.meta';

const pictures = demoPictures.map(({ src, label }) => ({ src, alt: label }));

export function PhotoPlanetDemo() {
  const [speed, setSpeed] = useState(1);
  return (
    <DemoStage
      fill
      name={photoPlanetMeta.name}
      settings={
        <RangeSetting
          label="Speed"
          min={0}
          max={5}
          step={0.25}
          unit="×"
          value={speed}
          onChange={setSpeed}
        />
      }
    >
      <PhotoPlanet pictures={pictures} speed={speed} />
    </DemoStage>
  );
}
