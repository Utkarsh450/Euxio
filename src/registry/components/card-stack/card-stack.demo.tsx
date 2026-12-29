import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { CardStack } from './card-stack.component';
import { cardStackMeta } from './card-stack.meta';

const items = [
  { id: 'peak', label: 'Peak' },
  { id: 'bloom', label: 'Bloom' },
  { id: 'dunes', label: 'Dunes' },
  { id: 'ink', label: 'Ink' },
].map((item) => ({
  ...item,
  content: (
    <img
      loading="lazy"
      decoding="async"
      src={`/art/${item.id}.webp`}
      alt=""
      width={624}
      height={800}
      draggable={false}
    />
  ),
}));

export function CardStackDemo() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [every, setEvery] = useState(2);
  const [spread, setSpread] = useState(1);
  const [tilt, setTilt] = useState(true);

  return (
    <DemoStage
      name={cardStackMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <label className={setting.row}>
            Play every
            <select
              value={every}
              onChange={(event) => {
                setEvery(Number(event.target.value));
                setPlaying(true);
              }}
              className={setting.select}
            >
              <option value={2}>2 seconds</option>
              <option value={4}>4 seconds</option>
              <option value={8}>8 seconds</option>
            </select>
          </label>
          <RangeSetting
            label="Spread"
            min={0.4}
            max={1.2}
            step={0.1}
            value={spread}
            onChange={setSpread}
          />
          <label className={setting.row}>
            Tilt
            <input
              type="checkbox"
              checked={tilt}
              onChange={(event) => setTilt(event.target.checked)}
              className={setting.checkbox}
            />
          </label>
        </>
      }
    >
      <CardStack
        aria-label="Artwork"
        items={items}
        index={index}
        onIndexChange={setIndex}
        {...(playing && { autoPlay: every })}
        spread={spread}
        tilt={tilt}
      />
    </DemoStage>
  );
}
