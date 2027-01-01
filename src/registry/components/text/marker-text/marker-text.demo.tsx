import { useState } from 'react';
import { DemoStage, SelectSetting } from '@/registry/demo-kit';
import { MarkerText } from './marker-text.component';
import { markerTextMeta } from './marker-text.meta';

const inks = [
  { value: '#ffd338', label: 'Yellow' },
  { value: '#7be0a0', label: 'Green' },
  { value: '#ff9fc6', label: 'Pink' },
] as const;

export function MarkerTextDemo() {
  const [ink, setInk] = useState<(typeof inks)[number]['value']>('#ffd338');
  return (
    <DemoStage
      name={markerTextMeta.name}
      settings={<SelectSetting label="Marker" options={inks} value={ink} onChange={setInk} />}
    >
      <p className="max-w-[17ch] text-center text-3xl leading-[1.35] font-semibold tracking-[-0.035em] text-balance @2xl:text-5xl @2xl:leading-[1.3]">
        Ship it in <MarkerText look="strike">a month</MarkerText>{' '}
        <MarkerText key={ink} color={ink} delay={0.35}>
          an afternoon
        </MarkerText>{' '}
        with code that is{' '}
        <MarkerText look="circle" delay={0.9} color="#4d7cdc">
          really yours
        </MarkerText>
      </p>
    </DemoStage>
  );
}
