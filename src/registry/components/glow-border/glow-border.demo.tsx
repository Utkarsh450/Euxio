import { Cloud, Lock, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { GlowBorder } from './glow-border.component';
import { glowBorderMeta } from './glow-border.meta';

const cards = [
  { name: 'Fast', Icon: Zap },
  { name: 'Private', Icon: Lock },
  { name: 'Synced', Icon: Cloud },
  { name: 'Smart', Icon: Sparkles },
];

export function GlowBorderDemo() {
  const [reach, setReach] = useState(80);
  const [spread, setSpread] = useState(50);
  return (
    <DemoStage
      name={glowBorderMeta.name}
      tryOut="sweep"
      settings={
        <>
          <RangeSetting
            label="Reach"
            min={0}
            max={200}
            step={10}
            unit="px"
            value={reach}
            onChange={setReach}
          />
          <RangeSetting
            label="Spread"
            min={20}
            max={120}
            step={10}
            value={spread}
            onChange={setSpread}
          />
        </>
      }
    >
      <div className="grid w-full max-w-64 grid-cols-2 gap-3 @2xl:max-w-xl @2xl:gap-4">
        {cards.map(({ name, Icon }) => (
          <GlowBorder key={name} reach={reach} spread={spread} className="p-4 @2xl:p-7">
            <Icon aria-hidden className="size-5 text-muted-foreground" />
            <p className="mt-6 text-sm font-medium">{name}</p>
          </GlowBorder>
        ))}
      </div>
    </DemoStage>
  );
}
