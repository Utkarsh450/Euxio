import { useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { ZipperReveal } from './zipper-reveal.component';
import { zipperRevealMeta } from './zipper-reveal.meta';

const cloths = [
  { value: 'cherry', label: 'Cherry', color: '#e2443b' },
  { value: 'denim', label: 'Denim', color: '#3a5f9e' },
  { value: 'forest', label: 'Forest', color: '#2f7a5c' },
] as const;
const metals = [
  { value: 'brass', label: 'Brass', color: '#d9b46a' },
  { value: 'silver', label: 'Silver', color: '#c3c9d1' },
] as const;

export function ZipperRevealDemo() {
  const [cloth, setCloth] = useState<(typeof cloths)[number]['value']>('cherry');
  const [metal, setMetal] = useState<(typeof metals)[number]['value']>('brass');
  const look = cloths.find(({ value }) => value === cloth) ?? cloths[0];
  const shine = metals.find(({ value }) => value === metal) ?? metals[0];
  return (
    <DemoStage
      fill
      name={zipperRevealMeta.name}
      settings={
        <>
          <ChoiceSetting label="Cloth" options={cloths} value={cloth} onChange={setCloth} />
          <ChoiceSetting label="Metal" options={metals} value={metal} onChange={setMetal} />
        </>
      }
    >
      <ZipperReveal color={look.color} metal={shine.color} className="size-full">
        <div className="relative grid size-full place-items-center">
          <img
            src="/art/dunes.webp"
            alt=""
            loading="lazy"
            draggable={false}
            className="absolute inset-0 size-full object-cover"
          />
          <p className="relative rounded-full bg-black/60 px-6 py-3 text-2xl font-semibold tracking-tight text-white @2xl:text-4xl">
            Surprise!
          </p>
        </div>
      </ZipperReveal>
    </DemoStage>
  );
}
