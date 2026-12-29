import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { TiltCard, TiltLayer } from './tilt-card.component';
import { tiltCardMeta } from './tilt-card.meta';

export function TiltCardDemo() {
  const [max, setMax] = useState(12);
  const [glare, setGlare] = useState(true);
  return (
    <DemoStage
      name={tiltCardMeta.name}
      tryOut="sweep"
      settings={
        <>
          <RangeSetting label="Lean" min={4} max={24} unit="°" value={max} onChange={setMax} />
          <label className={setting.row}>
            Light
            <input
              type="checkbox"
              checked={glare}
              onChange={(event) => setGlare(event.target.checked)}
              className={setting.checkbox}
            />
          </label>
        </>
      }
    >
      <TiltCard max={max} glare={glare} className="w-60 p-4 shadow-lg @2xl:w-80">
        <TiltLayer depth={46}>
          <img
            loading="lazy"
            decoding="async"
            src="/art/dunes.webp"
            alt=""
            width={624}
            height={800}
            className="h-44 w-full rounded-2xl object-cover shadow-md @2xl:h-56"
          />
        </TiltLayer>
        <TiltLayer depth={28} className="mt-4">
          <p className="font-semibold tracking-tight">Dunes</p>
          <p className="text-sm text-muted-foreground">Print, 40 by 50 cm</p>
        </TiltLayer>
        <TiltLayer depth={62} className="mt-4">
          <button
            type="button"
            className="min-h-11 w-full cursor-pointer rounded-full bg-foreground text-sm font-medium text-background"
          >
            Add to bag
          </button>
        </TiltLayer>
      </TiltCard>
    </DemoStage>
  );
}
