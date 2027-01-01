import { useCallback, useRef, useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting, useDemoTicks } from '@/registry/demo-kit';
import { VoiceField } from './voice-field.component';
import { voiceFieldMeta } from './voice-field.meta';

const colors = [
  { value: '#4d7cdc', label: 'Blue', color: '#4d7cdc' },
  { value: '#e0662e', label: 'Orange', color: '#e0662e' },
  { value: '#1f9d5c', label: 'Green', color: '#1f9d5c' },
] as const;
type Color = (typeof colors)[number]['value'];

const said = 'Remind me to call the bakery at six, and ask if the fennel bread is back.'.split(' ');
const TICK = 340;
/** Ticks before the first word, and after the last one. */
const BEFORE = 4;
const AFTER = 10;

export function VoiceFieldDemo() {
  const [color, setColor] = useState<Color>('#4d7cdc');
  const [loud, setLoud] = useState(0.8);
  const [listening, setListening] = useState(true);
  const [tick, setTick] = useState(0);
  const ref = useDemoTicks(TICK, () => {
    if (listening) setTick((now) => (now + 1) % (BEFORE + said.length + AFTER));
  });
  const volume = useRef(loud);
  // A made-up voice: syllables, and short breaths between them.
  const level = useCallback(() => {
    const now = performance.now() / 1000;
    const breath = Math.max(0, Math.sin(now * 1.7) * 0.6 + 0.55);
    return volume.current * breath * (0.55 + 0.45 * Math.abs(Math.sin(now * 7.3)));
  }, []);
  return (
    <DemoStage
      name={voiceFieldMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={colors} value={color} onChange={setColor} />
          <RangeSetting
            label="Volume"
            min={0}
            max={1}
            step={0.05}
            unit=""
            value={loud}
            onChange={(next) => {
              setLoud(next);
              volume.current = next;
            }}
          />
        </>
      }
    >
      <div ref={ref} className="flex w-full justify-center">
        <VoiceField
          level={level}
          text={said.slice(0, Math.max(0, tick - BEFORE)).join(' ')}
          listening={listening}
          onListeningChange={setListening}
          seconds={(tick * TICK) / 1000}
          color={color}
        />
      </div>
    </DemoStage>
  );
}
