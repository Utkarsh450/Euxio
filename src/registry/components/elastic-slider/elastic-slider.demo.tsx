import { Moon, Sun, Volume1, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ElasticSlider } from './elastic-slider.component';
import { elasticSliderMeta } from './elastic-slider.meta';

const percent = (value: number) => `${value}%`;

export function ElasticSliderDemo() {
  const [volume, setVolume] = useState(60);
  const [light, setLight] = useState(30);
  const [step, setStep] = useState(1);
  return (
    <DemoStage
      enlarge="center"
      name={elasticSliderMeta.name}
      settings={
        <RangeSetting
          label="Step"
          note="Drag a bar to feel it"
          min={1}
          max={25}
          value={step}
          unit="%"
          onChange={setStep}
        />
      }
    >
      <div className="w-76 max-w-full space-y-3 rounded-3xl border border-border bg-card px-5 py-4 text-card-foreground">
        <ElasticSlider
          label="Volume"
          value={volume}
          onValueChange={setVolume}
          step={step}
          start={<Volume1 />}
          end={<Volume2 />}
          formatValue={percent}
          className="**:data-slider-fill:bg-linear-to-r **:data-slider-fill:from-[#4f7bff] **:data-slider-fill:to-[#a15bff]"
        />
        <ElasticSlider
          label="Brightness"
          value={light}
          onValueChange={setLight}
          step={step}
          start={<Moon />}
          end={<Sun />}
          formatValue={percent}
          className="**:data-slider-fill:bg-linear-to-r **:data-slider-fill:from-[#ff7a45] **:data-slider-fill:to-[#ffc53d]"
        />
      </div>
    </DemoStage>
  );
}
