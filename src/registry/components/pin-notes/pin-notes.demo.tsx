import { useState, type CSSProperties } from 'react';
import { ChoiceSetting, DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { PinNotes } from './pin-notes.component';
import { pinNotesMeta } from './pin-notes.meta';
import type { Pin } from './pin-notes.types';

const colors = [
  { value: '#2563eb', label: 'Blue', color: '#2563eb' },
  { value: '#c2410c', label: 'Orange', color: '#c2410c' },
  { value: '#7c3aed', label: 'Violet', color: '#7c3aed' },
  { value: '#0f766e', label: 'Teal', color: '#0f766e' },
] as const;

const noConnection = async () => {
  throw new Error('No connection');
};

export function PinNotesDemo() {
  const [pins, setPins] = useState<readonly Pin[]>([
    { target: 'Buy button', note: 'Say “Add to bag” instead.' },
  ]);
  const [color, setColor] = useState<(typeof colors)[number]['value']>(colors[0].value);
  const [fails, setFails] = useState(false);
  const look: CSSProperties & Record<'--pin', string> = { '--pin': color };
  return (
    <DemoStage
      soft
      name={pinNotesMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={colors} value={color} onChange={setColor} />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <PinNotes
        label="Product card"
        pins={pins}
        onPinsChange={setPins}
        onPrompt={fails ? noConnection : undefined}
        style={look}
        className="max-w-80"
      >
        <article className="overflow-hidden rounded-2xl border border-border/70 bg-card">
          <img
            data-pin="Picture"
            src="/art/dunes.webp"
            alt="Hills in pink, green and blue"
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="h-32 w-full object-cover @2xl:h-40"
          />
          <div className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p data-pin="Title" className="w-fit text-base font-semibold">
                Dunes
              </p>
              <p data-pin="Price" className="mt-0.5 w-fit text-muted-foreground">
                Print, $48
              </p>
            </div>
            <button
              type="button"
              data-pin="Buy button"
              className="h-10 shrink-0 cursor-pointer rounded-full bg-foreground px-5 font-medium text-background"
            >
              Buy
            </button>
          </div>
        </article>
      </PinNotes>
    </DemoStage>
  );
}
