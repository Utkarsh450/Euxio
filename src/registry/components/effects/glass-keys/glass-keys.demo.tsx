import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting, SwitchSetting } from '@/registry/demo-kit';
import { GlassKeys } from './glass-keys.component';
import { glassKeysMeta } from './glass-keys.meta';

const palettes = [
  {
    value: 'candy',
    label: 'Candy',
    color: 'linear-gradient(135deg,#3d6bff,#ff4f8b,#ffb43d)',
    colors: ['#3d6bff', '#ff4f8b', '#ffb43d'],
  },
  {
    value: 'lagoon',
    label: 'Lagoon',
    color: 'linear-gradient(135deg,#0fb5c9,#5a5cff,#3fe0a0)',
    colors: ['#0fb5c9', '#5a5cff', '#3fe0a0'],
  },
  {
    value: 'ember',
    label: 'Ember',
    color: 'linear-gradient(135deg,#ff5a2b,#b6204f,#ffc04a)',
    colors: ['#ff5a2b', '#b6204f', '#ffc04a'],
  },
  {
    value: 'orchid',
    label: 'Orchid',
    color: 'linear-gradient(135deg,#8b4dff,#f05ac8,#69a7ff)',
    colors: ['#8b4dff', '#f05ac8', '#69a7ff'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

const keys = [
  { letter: 'E', name: 'Explore', detail: 'All work' },
  { letter: 'U', name: 'Uploads', detail: '12 new' },
  { letter: 'X', name: 'Export', detail: 'As files' },
  { letter: 'I', name: 'Inbox', detail: '3 unread' },
  { letter: 'O', name: 'Open', detail: 'Last one' },
];

export function GlassKeysDemo() {
  const [palette, setPalette] = useState<Palette>('candy');
  const [speed, setSpeed] = useState(1);
  const [bend, setBend] = useState(1);
  const [tilt, setTilt] = useState(1);
  const [hasBar, setHasBar] = useState(true);
  const [presses, setPresses] = useState(0);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  const count = presses === 1 ? '1 press' : `${presses} presses`;
  return (
    <DemoStage
      fill
      name={glassKeysMeta.name}
      tryOut="press"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Speed"
            min={0}
            max={3}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
          <RangeSetting
            label="Bend"
            min={0}
            max={1.6}
            step={0.1}
            unit="×"
            value={bend}
            onChange={setBend}
          />
          <RangeSetting
            label="Tilt"
            min={0}
            max={2}
            step={0.1}
            unit="×"
            value={tilt}
            onChange={setTilt}
          />
          <SwitchSetting label="Space bar" checked={hasBar} onChange={setHasBar} />
        </>
      }
    >
      <GlassKeys
        keys={keys}
        bar={hasBar ? { name: 'Space', detail: presses === 0 ? 'Press it' : count } : undefined}
        colors={look.colors}
        speed={speed}
        bend={bend}
        tilt={tilt}
        onPress={() => setPresses((now) => now + 1)}
        className="size-full"
      />
    </DemoStage>
  );
}
