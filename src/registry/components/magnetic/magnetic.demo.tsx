import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Magnetic } from './magnetic.component';
import { magneticMeta } from './magnetic.meta';

const round =
  'inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-card-foreground shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring *:[svg]:size-5';

export function MagneticDemo() {
  const [strength, setStrength] = useState(0.35);
  const [reach, setReach] = useState(48);
  return (
    <DemoStage
      enlarge="center"
      name={magneticMeta.name}
      settings={
        <>
          <RangeSetting
            label="Strength"
            min={0.1}
            max={0.8}
            step={0.05}
            value={strength}
            onChange={setStrength}
          />
          <RangeSetting
            label="Reach"
            min={0}
            max={160}
            step={10}
            unit="px"
            value={reach}
            onChange={setReach}
          />
        </>
      }
    >
      <div className="flex items-center gap-3 @2xl:gap-9">
        <Magnetic strength={strength} reach={reach}>
          <button type="button" aria-label="Call" className={round}>
            <Phone aria-hidden />
          </button>
        </Magnetic>
        <Magnetic strength={strength} reach={reach}>
          <button
            type="button"
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 text-base font-medium whitespace-nowrap text-background outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background @2xl:px-6"
          >
            Let’s talk
            <ArrowUpRight aria-hidden className="size-5" />
          </button>
        </Magnetic>
        <Magnetic strength={strength} reach={reach}>
          <button type="button" aria-label="Write" className={round}>
            <Mail aria-hidden />
          </button>
        </Magnetic>
      </div>
    </DemoStage>
  );
}
