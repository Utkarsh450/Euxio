import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { ExpandableList } from './expandable-list.component';
import { expandableListMeta } from './expandable-list.meta';

const prints = [
  {
    id: 'peak',
    title: 'Peak',
    subtitle: '40 by 50 cm',
    details: 'First light on the ridge. Printed on heavy matte paper, ready to frame.',
  },
  {
    id: 'bloom',
    title: 'Bloom',
    subtitle: '30 by 40 cm',
    details: 'Petals seen from very close. Best in a room with soft daylight.',
  },
  {
    id: 'ink',
    title: 'Ink',
    subtitle: '50 by 70 cm',
    details: 'One drop in still water. The largest print of the series.',
  },
];

export function ExpandableListDemo() {
  const [pictures, setPictures] = useState(true);
  return (
    <DemoStage
      name={expandableListMeta.name}
      settings={
        <label className={setting.row}>
          Pictures
          <input
            type="checkbox"
            checked={pictures}
            onChange={(event) => setPictures(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <ExpandableList
        aria-label="Prints"
        className="max-w-72 rounded-3xl border border-border bg-card p-2 @2xl:max-w-lg"
        items={prints.map((print) => ({
          ...print,
          picture: pictures && (
            <img
              loading="lazy"
              decoding="async"
              src={`/art/${print.id}.webp`}
              alt=""
              width={624}
              height={800}
              className="size-full object-cover"
            />
          ),
        }))}
      />
    </DemoStage>
  );
}
