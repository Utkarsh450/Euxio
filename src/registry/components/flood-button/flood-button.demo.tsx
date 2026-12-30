import { ArrowRight, Download } from 'lucide-react';
import { useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { FloodButton } from './flood-button.component';
import { floodButtonMeta } from './flood-button.meta';

const looks = [
  { value: 'blue', label: 'Blue' },
  { value: 'lime', label: 'Lime' },
  { value: 'coral', label: 'Coral' },
] as const;
type Look = (typeof looks)[number]['value'];
const liquids = {
  blue: { color: '#1450d2', ink: '#ffffff' },
  lime: { color: '#c8f031', ink: '#17200a' },
  coral: { color: '#ff6b4a', ink: '#2a0a02' },
} as const;

export function FloodButtonDemo() {
  const [look, setLook] = useState<Look>('blue');
  return (
    <DemoStage
      enlarge="center"
      name={floodButtonMeta.name}
      settings={<ChoiceSetting label="Liquid" options={looks} value={look} onChange={setLook} />}
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        <FloodButton {...liquids[look]}>
          Get started
          <ArrowRight aria-hidden />
        </FloodButton>
        <FloodButton {...liquids[look]} className="bg-foreground/5">
          <Download aria-hidden />
          Download
        </FloodButton>
      </div>
    </DemoStage>
  );
}
