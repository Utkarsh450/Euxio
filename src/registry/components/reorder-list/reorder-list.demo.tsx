import { CloudRain, Moon, Sparkles, Waves } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ReorderList } from './reorder-list.component';
import { reorderListMeta } from './reorder-list.meta';

const cover = (colors: string, icon: ReactNode) => (
  <span className={`flex items-center justify-center bg-linear-to-br p-2.5 text-white ${colors}`}>
    {icon}
  </span>
);
const songs = [
  {
    id: 'tide',
    label: 'Low tide',
    detail: 'Harbor Lights',
    media: cover('from-[#2f9bff] to-[#5b4bff]', <Waves />),
  },
  {
    id: 'moon',
    label: 'Second moon',
    detail: 'Ada North',
    media: cover('from-[#8a5bff] to-[#d94fb8]', <Moon />),
  },
  {
    id: 'rain',
    label: 'Rain on tin',
    detail: 'The Porches',
    media: cover('from-[#0f9f8f] to-[#2b7bd6]', <CloudRain />),
  },
  {
    id: 'spark',
    label: 'Little sparks',
    detail: 'June and May',
    media: cover('from-[#ff8a3d] to-[#e0457b]', <Sparkles />),
  },
];

export function ReorderListDemo() {
  const [queue, setQueue] = useState(songs);
  const [count, setCount] = useState(4);
  return (
    <DemoStage
      name={reorderListMeta.name}
      settings={<RangeSetting label="Songs" min={2} max={4} value={count} onChange={setCount} />}
    >
      <ReorderList
        label="Up next"
        items={queue.slice(0, count)}
        onOrderChange={(next) =>
          setQueue((now) => [
            ...next.flatMap(({ id }) => songs.find((song) => song.id === id) ?? []),
            ...now.slice(count),
          ])
        }
      />
    </DemoStage>
  );
}
