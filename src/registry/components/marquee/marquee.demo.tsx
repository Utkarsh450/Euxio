import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Marquee } from './marquee.component';
import { marqueeMeta } from './marquee.meta';

const art = ['peak', 'bloom', 'dunes', 'ink', 'flower'];

export function MarqueeDemo() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(40);
  const [right, setRight] = useState(false);
  return (
    <DemoStage
      name={marqueeMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <RangeSetting
            label="Speed"
            min={10}
            max={160}
            step={10}
            value={speed}
            onChange={setSpeed}
          />
          <label className={setting.row}>
            To the right
            <input
              type="checkbox"
              checked={right}
              onChange={(event) => setRight(event.target.checked)}
              className={setting.checkbox}
            />
          </label>
        </>
      }
    >
      <Marquee
        aria-label="Artwork"
        speed={speed}
        paused={!playing}
        direction={right ? 'right' : 'left'}
      >
        {art.map((name) => (
          <img
            loading="lazy"
            decoding="async"
            key={name}
            src={`/art/${name}.webp`}
            alt=""
            width={96}
            height={128}
            draggable={false}
            className="h-32 w-24 rounded-xl object-cover @2xl:h-72 @2xl:w-54 @2xl:rounded-3xl"
          />
        ))}
      </Marquee>
    </DemoStage>
  );
}
