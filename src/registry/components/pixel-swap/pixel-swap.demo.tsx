import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { PixelSwap } from './pixel-swap.component';
import { pixelSwapMeta } from './pixel-swap.meta';

const colors = [
  { value: 'text', label: 'Text color', color: 'var(--foreground)' },
  { value: 'pink', label: 'Pink', color: '#ff3d81' },
  { value: 'blue', label: 'Blue', color: '#0a84ff' },
  { value: 'lime', label: 'Lime', color: '#c6f135' },
] as const;
type Color = (typeof colors)[number]['value'];

export function PixelSwapDemo() {
  const [choice, setChoice] = useState<Color>('lime');
  const [columns, setColumns] = useState(14);
  const [duration, setDuration] = useState(0.7);
  const color = colors.find(({ value }) => value === choice)?.color;
  return (
    <DemoStage
      name={pixelSwapMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Pixels" options={colors} value={choice} onChange={setChoice} />
          <RangeSetting label="Columns" min={4} max={40} value={columns} onChange={setColumns} />
          <RangeSetting
            label="Seconds"
            min={0.3}
            max={2}
            step={0.1}
            unit="s"
            value={duration}
            onChange={setDuration}
          />
        </>
      }
    >
      <PixelSwap
        color={choice === 'text' ? undefined : color}
        columns={columns}
        duration={duration}
        className="aspect-4/5 h-full max-h-60 rounded-3xl shadow-xl @2xl:max-h-96"
        front={
          <img
            loading="lazy"
            decoding="async"
            src="/art/peak.webp"
            alt="A pink mountain"
            draggable={false}
            className="size-full object-cover"
          />
        }
        back={
          <span className="flex size-full flex-col justify-between bg-foreground p-5 text-background @2xl:p-7">
            <span className="text-sm">Peak</span>
            <span className="text-2xl leading-none font-semibold tracking-[-0.03em] @2xl:text-4xl">
              Made of sand and light
            </span>
          </span>
        }
      />
    </DemoStage>
  );
}
