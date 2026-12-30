import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { AnnouncementBar } from './announcement-bar.component';
import { announcementBarMeta } from './announcement-bar.meta';

const looks = [
  { value: 'ink', label: 'Ink', color: 'var(--foreground)' },
  { value: 'blue', label: 'Blue', color: '#1450d2' },
  { value: 'lime', label: 'Lime', color: '#c8f031' },
] as const;
type Look = (typeof looks)[number]['value'];
const classes = { ink: '', blue: 'bg-[#1450d2] text-white', lime: 'bg-[#c8f031] text-[#17200a]' };

const messages = [
  {
    id: 'oven',
    text: 'The new oven is here. Rye is back on Tuesdays.',
    link: { label: 'See the week', href: '#week' },
  },
  { id: 'holiday', text: 'We’re closed on Monday for the holiday.' },
  {
    id: 'class',
    text: 'Two seats left in Saturday’s bread class.',
    link: { label: 'Take one', href: '#class' },
  },
];

export function AnnouncementBarDemo() {
  const [look, setLook] = useState<Look>('ink');
  const [every, setEvery] = useState(5);
  const [open, setOpen] = useState(true);
  return (
    <DemoStage
      name={announcementBarMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Stays"
            min={0}
            max={10}
            step={1}
            unit="s"
            value={every}
            onChange={setEvery}
          />
        </>
      }
    >
      {/* The top of a small website, so it shows what moves when the bar closes. */}
      <div className="h-64 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">
        <AnnouncementBar
          messages={messages}
          every={every}
          open={open}
          onOpenChange={setOpen}
          className={classes[look]}
        />
        <div className="p-6">
          <p className="text-sm font-medium">Fennel & Rye</p>
          <p className="mt-6 max-w-[14ch] text-4xl leading-none font-semibold tracking-[-0.045em]">
            Bread, before you wake up
          </p>
          {!open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-6 h-11 cursor-pointer rounded-full bg-secondary px-5 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              Show the news again
            </button>
          )}
        </div>
      </div>
    </DemoStage>
  );
}
