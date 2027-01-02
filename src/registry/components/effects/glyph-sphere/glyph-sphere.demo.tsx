import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { GlyphSphere } from './glyph-sphere.component';
import { glyphSphereMeta } from './glyph-sphere.meta';

const scripts = [
  { value: 'code', label: 'Code' },
  { value: 'hindi', label: 'हिन्दी' },
  { value: 'kana', label: 'カナ' },
  { value: 'bits', label: '01' },
] as const;
const sets = {
  code: 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789{}[]<>/*+=#%&?!@$',
  hindi: 'अआइईउऊएओकखगघचछजझटठडढतथदधनपफबभमयरलवशषसह०१२३४५६७८९',
  kana: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン',
  bits: '01',
} as const;
const words = {
  code: ['hello', 'ship it', 'euxio'],
  hindi: ['नमस्ते', 'चलो', 'वाह'],
  kana: ['こんにちは', 'ありがとう'],
  bits: ['1010', 'yes', 'no'],
} as const;
const colors = [
  { value: '#4d7cdc', label: 'Blue', color: '#4d7cdc' },
  { value: '#ff6a2b', label: 'Orange', color: '#ff6a2b' },
  { value: '#12a58a', label: 'Mint', color: '#12a58a' },
  { value: '#e8437f', label: 'Pink', color: '#e8437f' },
] as const;

export function GlyphSphereDemo() {
  const [script, setScript] = useState<keyof typeof sets>('code');
  const [color, setColor] = useState<(typeof colors)[number]['value']>('#4d7cdc');
  const [count, setCount] = useState(900);
  const [speed, setSpeed] = useState(1);
  return (
    <DemoStage
      fill
      name={glyphSphereMeta.name}
      settings={
        <>
          <ChoiceSetting label="Letters" options={scripts} value={script} onChange={setScript} />
          <ChoiceSetting label="Color" options={colors} value={color} onChange={setColor} />
          <RangeSetting
            label="How many"
            min={200}
            max={2400}
            step={100}
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Speed"
            min={0}
            max={4}
            step={0.25}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <GlyphSphere
        glyphs={sets[script]}
        words={words[script]}
        color={color}
        count={count}
        speed={speed}
        className="size-full"
      />
    </DemoStage>
  );
}
