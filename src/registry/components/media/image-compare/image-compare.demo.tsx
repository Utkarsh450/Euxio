import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { ImageCompare } from './image-compare.component';
import { imageCompareMeta } from './image-compare.meta';

const picture = { src: '/art/peak.webp', width: 624, height: 800, draggable: false };

export function ImageCompareDemo() {
  const [showLabels, setShowLabels] = useState(true);
  return (
    <DemoStage
      name={imageCompareMeta.name}
      settings={
        <label className={setting.row}>
          Labels
          <input
            type="checkbox"
            checked={showLabels}
            onChange={(event) => setShowLabels(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <ImageCompare
        showLabels={showLabels}
        before={
          <img
            loading="lazy"
            decoding="async"
            {...picture}
            alt="Artwork without color"
            className="contrast-90 grayscale"
          />
        }
        after={<img loading="lazy" decoding="async" {...picture} alt="The same artwork in color" />}
        className="w-64 @2xl:w-80"
      />
    </DemoStage>
  );
}
