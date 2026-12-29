import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { TypeLens } from './type-lens.component';
import { typeLensMeta } from './type-lens.meta';

const fonts = [
  { value: 'font-serif', label: 'Serif' },
  { value: 'font-sans', label: 'Sans' },
  { value: 'font-mono', label: 'Mono' },
] as const;
const inks = [
  { value: 'text-foreground/40', label: 'Pale' },
  { value: 'text-foreground/85', label: 'Dark' },
] as const;

export function TypeLensDemo() {
  const [font, setFont] = useState<(typeof fonts)[number]['value']>('font-serif');
  const [ink, setInk] = useState<(typeof inks)[number]['value']>('text-foreground/85');
  const [size, setSize] = useState(28);
  return (
    <DemoStage
      soft
      name={typeLensMeta.name}
      settings={
        <>
          <ChoiceSetting label="Headline" options={fonts} value={font} onChange={setFont} />
          <RangeSetting
            label="Headline size"
            unit="px"
            min={20}
            max={36}
            value={size}
            onChange={setSize}
          />
          <ChoiceSetting label="Text" options={inks} value={ink} onChange={setInk} />
        </>
      }
    >
      <TypeLens label="Article" defaultPart="Headline" className="max-w-80">
        <article className="rounded-2xl border border-border/70 bg-card p-5">
          <p
            data-type="Topic"
            className="w-fit text-xs font-semibold tracking-wide text-orange-700 dark:text-orange-300"
          >
            Travel
          </p>
          <p
            data-type="Headline"
            style={{ fontSize: size }}
            className={`mt-2 w-fit leading-[1.15] tracking-tight text-balance ${font}`}
          >
            A slow week by the sea
          </p>
          <p data-type="Text" className={`mt-3 w-fit text-sm leading-6 ${ink}`}>
            Pack light, take the early train and leave your plans at home.
          </p>
        </article>
      </TypeLens>
    </DemoStage>
  );
}
