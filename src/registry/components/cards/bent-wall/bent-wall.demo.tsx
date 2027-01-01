import { useState, type ReactNode } from 'react';
import { DemoStage, demoPictures, RangeSetting } from '@/registry/demo-kit';
import { LikeButton } from '@/registry/components/buttons/like-button';
import { StarRating } from '@/registry/components/input/star-rating';
import { Toggle } from '@/registry/components/buttons/toggle';
import { BentWall } from './bent-wall.component';
import { bentWallMeta } from './bent-wall.meta';
import type { WallTile } from './bent-wall.types';

const Likes = () => {
  const [liked, setLiked] = useState(false);
  return <LikeButton liked={liked} count={liked ? 129 : 128} onLikedChange={setLiked} />;
};
const Stars = () => {
  const [value, setValue] = useState<number | null>(null);
  return (
    <StarRating label="How was it?" value={value} onValueChange={setValue} className="scale-80" />
  );
};
const Quiet = () => {
  const [on, setOn] = useState(true);
  return <Toggle label="Quiet hours" checked={on} onCheckedChange={setOn} className="w-44" />;
};
const Count = () => {
  const [count, setCount] = useState(3);
  return (
    <button
      type="button"
      onClick={() => setCount(count + 1)}
      className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl px-6 py-3 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="text-4xl font-semibold tabular-nums">{count}</span>
      <span className="text-sm text-muted-foreground">Add one</span>
    </button>
  );
};

const live: Readonly<Record<string, readonly [string, () => ReactNode]>> = {
  1: ['Likes', Likes],
  4: ['Quiet hours', Quiet],
  6: ['Rating', Stars],
  9: ['Counter', Count],
};
/** Pictures, with something to use in between. */
const pictures = demoPictures.values();
const tiles: readonly WallTile[] = Array.from({ length: 12 }, (_, index) => {
  const [label, Live] = live[index] ?? [];
  if (label && Live) return { id: label, label, content: <Live /> };
  const picture = pictures.next().value ?? demoPictures[0];
  return {
    id: picture.id,
    label: picture.label,
    content: (
      <img
        loading="lazy"
        src={picture.src}
        alt={picture.label}
        draggable={false}
        decoding="async"
        className="size-full object-cover"
      />
    ),
  };
});

export function BentWallDemo() {
  const [bend, setBend] = useState(0.6);
  const [gap, setGap] = useState(18);
  const [columns, setColumns] = useState(4);
  return (
    <DemoStage
      fill
      name={bentWallMeta.name}
      settings={
        <>
          <RangeSetting label="Bend" min={0} max={1} step={0.05} value={bend} onChange={setBend} />
          <RangeSetting label="Gap" min={4} max={48} unit="px" value={gap} onChange={setGap} />
          <RangeSetting label="Columns" min={3} max={6} value={columns} onChange={setColumns} />
        </>
      }
    >
      <BentWall
        label="Ideas"
        tiles={tiles}
        columns={columns}
        bend={bend}
        gap={gap}
        className="size-full"
      />
    </DemoStage>
  );
}
