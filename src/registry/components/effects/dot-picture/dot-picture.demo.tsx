import { useState } from 'react';
import { ChoiceSetting, demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DotPicture } from './dot-picture.component';
import { dotPictureMeta } from './dot-picture.meta';

const looks = [
  { value: 'dots', label: 'Dots' },
  { value: 'letters', label: 'Letters' },
  { value: 'dither', label: 'Pixels' },
] as const;
const inks = [
  { value: 'own', label: 'Its own' },
  { value: 'green', label: 'Green', color: '#7dffa8' },
  { value: 'amber', label: 'Amber', color: '#ffb454' },
  { value: 'white', label: 'White', color: '#f4f4f2' },
] as const;
const colors = { green: '#7dffa8', amber: '#ffb454', white: '#f4f4f2' } as const;
const pictures = (['tulip', 'moon', 'bloom', 'peak'] as const).flatMap((id) =>
  demoPictures.filter((one) => one.id === id),
);

export function DotPictureDemo() {
  const [look, setLook] = useState<(typeof looks)[number]['value']>('dots');
  const [ink, setInk] = useState<(typeof inks)[number]['value']>('own');
  const [size, setSize] = useState(8);
  const [id, setId] = useState<(typeof pictures)[number]['id']>('tulip');
  const picture = pictures.find((one) => one.id === id) ?? pictures[0];
  if (!picture) return null;
  return (
    <DemoStage
      name={dotPictureMeta.name}
      settings={
        <>
          <ChoiceSetting label="Look" options={looks} value={look} onChange={setLook} />
          <ChoiceSetting label="Ink" options={inks} value={ink} onChange={setInk} />
          <RangeSetting
            label="Dot size"
            min={4}
            max={20}
            step={1}
            value={size}
            onChange={setSize}
          />
        </>
      }
    >
      <div className="w-full max-w-120">
        <DotPicture
          src={picture.src}
          alt={picture.label}
          look={look}
          size={size}
          {...(ink !== 'own' && { ink: colors[ink] })}
          className="aspect-4/3"
        />
        <div className="mt-4 flex justify-center gap-2.5">
          {pictures.map((one) => (
            <button
              key={one.id}
              type="button"
              aria-label={one.label}
              aria-pressed={one.id === id}
              onClick={() => setId(one.id)}
              className="size-12 cursor-pointer overflow-hidden rounded-xl opacity-60 transition duration-150 outline-none hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:opacity-100 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground"
            >
              <img src={one.src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </DemoStage>
  );
}
