import { useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { PeelSticker } from './peel-sticker.component';
import { peelStickerMeta } from './peel-sticker.meta';

const looks = [
  { value: 'lemon', label: 'Lemon' },
  { value: 'tomato', label: 'Tomato' },
  { value: 'sky', label: 'Sky' },
] as const;
type Look = (typeof looks)[number]['value'];
const inks = {
  lemon: 'bg-[#ffd338] text-[#231a00]',
  tomato: 'bg-[#ff5a3c] text-[#2b0700]',
  sky: 'bg-[#8fd3ff] text-[#04263d]',
} as const;

export function PeelStickerDemo() {
  const [look, setLook] = useState<Look>('lemon');
  const [round, setRound] = useState(0);
  return (
    <DemoStage
      enlarge="center"
      name={peelStickerMeta.name}
      settings={<ChoiceSetting label="Sticker" options={looks} value={look} onChange={setLook} />}
    >
      <PeelSticker
        key={round}
        label="Peel off the sticker"
        under={
          <div className="flex size-full flex-col items-center justify-center gap-1 bg-[#15161a] text-white">
            <p className="text-sm text-white/75">Your code</p>
            <p className="font-mono text-2xl font-semibold tracking-wider">SUNDAY20</p>
            <button
              type="button"
              onClick={() => setRound(round + 1)}
              className="mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm text-white/85 underline underline-offset-4 outline-none hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              Stick it back on
            </button>
          </div>
        }
      >
        <div className={`flex size-full flex-col justify-between p-5 ${inks[look]}`}>
          <p className="text-sm font-medium">This weekend only</p>
          <p className="text-6xl leading-none font-bold tracking-[-0.06em]">20% off</p>
        </div>
      </PeelSticker>
    </DemoStage>
  );
}
