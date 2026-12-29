import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SandText } from './sand-text.component';
import { sandTextMeta } from './sand-text.meta';

const words = ['Drift', 'Dunes', 'Desert'];
const palettes = [
  { value: 'ember', label: 'Ember', color: 'linear-gradient(90deg,#ff3d6e,#ff8a1f)' },
  { value: 'sea', label: 'Sea', color: 'linear-gradient(90deg,#0a84ff,#1fc7b6)' },
  { value: 'text', label: 'Text color', color: 'var(--foreground)' },
] as const;
type Palette = (typeof palettes)[number]['value'];
const colors: Readonly<Record<Palette, readonly string[] | undefined>> = {
  ember: ['#ff3d6e', '#ff5a4a', '#ff7432', '#ff8a1f'],
  sea: ['#0a84ff', '#119be8', '#18b1cf', '#1fc7b6'],
  text: undefined,
};

export function SandTextDemo() {
  const [word, setWord] = useState(0);
  const [palette, setPalette] = useState<Palette>('ember');
  const [reach, setReach] = useState(60);
  const [grains, setGrains] = useState(6000);
  return (
    <DemoStage
      name={sandTextMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Reach"
            min={20}
            max={160}
            step={10}
            unit=" px"
            value={reach}
            onChange={setReach}
          />
          <RangeSetting
            label="Grains"
            min={1000}
            max={12000}
            step={500}
            value={grains}
            onChange={setGrains}
          />
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 @2xl:gap-10">
        <p className="text-7xl leading-tight font-bold tracking-[-0.05em] @2xl:text-[10rem]">
          <SandText
            text={words[word] ?? ''}
            colors={colors[palette]}
            reach={reach}
            grains={grains}
          />
        </p>
        <button
          type="button"
          onClick={() => setWord((word + 1) % words.length)}
          className="min-h-11 cursor-pointer rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground transition active:scale-97"
        >
          Next word
        </button>
      </div>
    </DemoStage>
  );
}
