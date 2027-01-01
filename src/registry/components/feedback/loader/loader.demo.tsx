import { useState } from 'react';
import { DemoStage, RangeSetting, useDemoPlace } from '@/registry/demo-kit';
import { Loader } from './loader.component';
import { loaderMeta } from './loader.meta';

const plain = ['dots', 'ring', 'bars'] as const;

export function LoaderDemo() {
  const [chosen, setChosen] = useState(1);
  const scale = useDemoPlace() ? chosen * 1.8 : chosen;
  return (
    <DemoStage
      name={loaderMeta.name}
      settings={
        <RangeSetting
          label="Size"
          min={0.6}
          max={1.4}
          step={0.1}
          unit="×"
          value={chosen}
          onChange={setChosen}
        />
      }
    >
      <div className="flex flex-col items-center gap-7">
        <Loader label="Loading, with a cat" size={84 * scale} />
        <div className="flex min-h-9 items-center gap-12">
          {plain.map((variant) => (
            <Loader
              key={variant}
              variant={variant}
              label={`Loading, with ${variant}`}
              size={26 * scale}
            />
          ))}
        </div>
      </div>
    </DemoStage>
  );
}
