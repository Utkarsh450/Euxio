import { useState } from 'react';
import { DemoStage, SelectSetting } from '@/registry/demo-kit';
import { BentoGrid } from './bento-grid.component';
import { bentoGridMeta } from './bento-grid.meta';

const photo = (src: string) => (
  <>
    <img src={src} alt="" className="size-full object-cover" />
    <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
  </>
);

/** A few days in a small town by the sea. */
const tiles = [
  {
    id: 'walk',
    title: 'The long way round',
    text: 'Eleven kilometres along the dunes. Start early, there is no shade.',
    art: photo('/art/dunes.webp'),
    className: 'text-white',
  },
  {
    id: 'bread',
    title: 'Bread at six',
    text: 'The bakery sells out by eight. Ask for the one with fennel.',
    className: 'bg-[#ffd338] text-[#231a00]',
  },
  {
    id: 'moon',
    title: 'Moon over the rocks',
    text: 'Best seen from the old pier, about an hour after sunset.',
    art: photo('/art/photo-right.webp'),
    className: 'text-white',
  },
  {
    id: 'garden',
    title: 'Tulips until May',
    text: 'The field behind the station is open to everyone.',
    art: photo('/art/photo-front.webp'),
    className: 'text-white',
  },
  {
    id: 'ferry',
    title: 'Last ferry 21:40',
    text: 'It leaves on the minute. The next one goes at six in the morning.',
    className: 'bg-[#1450d2] text-white',
  },
  {
    id: 'peak',
    title: 'Up to the peak',
    text: 'Two hours to the top, and half of that back down.',
    art: photo('/art/peak.webp'),
    className: 'text-white',
  },
];

export function BentoGridDemo() {
  const [openId, setOpenId] = useState('walk');
  return (
    <DemoStage
      name={bentoGridMeta.name}
      settings={
        <SelectSetting
          label="Large tile"
          options={tiles.map(({ id, title }) => ({ value: id, label: title }))}
          value={openId}
          onChange={setOpenId}
        />
      }
    >
      <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl">
        <BentoGrid
          aria-label="Things to do"
          tiles={tiles}
          openId={openId}
          onOpenChange={setOpenId}
          className="@xl:h-[22rem]"
        />
      </div>
    </DemoStage>
  );
}
