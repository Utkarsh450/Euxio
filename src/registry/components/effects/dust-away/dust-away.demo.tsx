import { Trash2, Undo2 } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { playSound } from '@/registry/core/sound';
import { DustAway } from './dust-away.component';
import { Letter, Photo, Sheet } from './dust-away.demo.files';
import { dustAwayMeta } from './dust-away.meta';

const files: readonly { id: string; name: string; note: string; picture: ReactNode }[] = [
  {
    id: 'plan',
    name: 'Launch plan.pdf',
    note: 'Edited today',
    picture: <Letter tab="PDF" color="#d93025" />,
  },
  {
    id: 'cover',
    name: 'Tulip field.jpg',
    note: '4.2 MB',
    picture: <Photo src="/art/photo-front.webp" />,
  },
  { id: 'sales', name: 'Sales in May.xlsx', note: '12 sheets', picture: <Sheet /> },
  {
    id: 'notes',
    name: 'Interview notes.docx',
    note: '8 pages',
    picture: <Letter tab="DOC" color="#2b62c4" />,
  },
];
const sides = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
] as const;

export function DustAwayDemo() {
  const [gone, setGone] = useState<readonly string[]>([]);
  const [from, setFrom] = useState<'left' | 'right'>('left');
  const [wind, setWind] = useState(1);
  const undo = useRef<HTMLButtonElement>(null);
  const last = files.find(({ id }) => id === gone.at(-1));
  return (
    <DemoStage
      name={dustAwayMeta.name}
      settings={
        <>
          <ChoiceSetting label="Wind from" options={sides} value={from} onChange={setFrom} />
          <RangeSetting
            label="Wind"
            min={0.4}
            max={2}
            step={0.1}
            unit="×"
            value={wind}
            onChange={setWind}
          />
        </>
      }
    >
      <div className="flex h-88 w-full max-w-88 flex-col justify-between">
        <ul aria-label="Files">
          {files.map(({ id, name, note, picture }) => (
            <li key={id}>
              <DustAway gone={gone.includes(id)} from={from} wind={wind}>
                <div className="pb-2">
                  <div className="flex h-16 items-center gap-3 rounded-2xl bg-card pr-2 pl-2.5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.05)]">
                    <span className="flex w-12 shrink-0 justify-center">{picture}</span>
                    <span className="min-w-0 grow text-sm leading-5">
                      <span className="block truncate font-medium">{name}</span>
                      <span className="block truncate text-[0.8125rem] text-muted-foreground">
                        {note}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${name}`}
                      onClick={() => {
                        playSound('whoosh');
                        setGone((now) => [...now, id]);
                        undo.current?.focus({ preventScroll: true });
                      }}
                      className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors duration-150 outline-none hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 aria-hidden className="size-4.5" />
                    </button>
                  </div>
                </div>
              </DustAway>
            </li>
          ))}
        </ul>
        <div className="flex min-h-11 items-center justify-center gap-3 text-sm">
          <p aria-live="polite" className="text-muted-foreground">
            {last ? `${last.name} deleted` : ''}
          </p>
          <button
            ref={undo}
            type="button"
            aria-disabled={!last}
            onClick={() => {
              if (!last) return;
              playSound('pop');
              setGone((now) => now.slice(0, -1));
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-secondary px-4 font-medium text-secondary-foreground transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-0"
          >
            <Undo2 aria-hidden className="size-4" />
            Undo
          </button>
        </div>
      </div>
    </DemoStage>
  );
}
