import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SunSlider } from './sun-slider.component';
import { sunSliderMeta } from './sun-slider.meta';

export function SunSliderDemo() {
  const [time, setTime] = useState(1080);
  const [sunrise, setSunrise] = useState(6.5);
  const [sunset, setSunset] = useState(19.5);
  return (
    <DemoStage
      soft
      name={sunSliderMeta.name}
      settings={
        <>
          <RangeSetting
            label="Sunrise"
            min={4}
            max={9}
            step={0.5}
            unit=" h"
            value={sunrise}
            onChange={setSunrise}
          />
          <RangeSetting
            label="Sunset"
            min={16}
            max={22}
            step={0.5}
            unit=" h"
            value={sunset}
            onChange={setSunset}
          />
        </>
      }
    >
      <SunSlider
        label="Lights on"
        value={time}
        onValueChange={setTime}
        sunrise={sunrise * 60}
        sunset={sunset * 60}
      />
    </DemoStage>
  );
}
