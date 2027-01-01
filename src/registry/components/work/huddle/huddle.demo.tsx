import { Hand, Link } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  demoSettingStyles as setting,
  DemoStage,
  fakeRequest,
  OutcomeSetting,
} from '@/registry/demo-kit';
import { Huddle } from './huddle.component';
import { huddleMeta } from './huddle.meta';

const photo = (file: number) => (
  <img loading="lazy" decoding="async" src={`/people/${file}.webp`} alt="" />
);
const everyone = [
  { id: 'mina', name: 'Mina', avatar: photo(1) },
  { id: 'theo', name: 'Theo', avatar: photo(2) },
  { id: 'lena', name: 'Lena', avatar: photo(4) },
  { id: 'sami', name: 'Sami', avatar: photo(3) },
  { id: 'rosa', name: 'Rosa', avatar: photo(5) },
];
const you = { id: 'you', name: 'You', avatar: photo(6) };
/** Who talks when. An empty turn is a short silence. */
const turns = ['mina', 'you', '', 'theo', 'mina', '', 'you', 'theo'];

export function HuddleDemo() {
  const [joined, setJoined] = useState(false);
  const [turn, setTurn] = useState(0);
  const [count, setCount] = useState(2);
  const [fails, setFails] = useState(false);
  const [said, setSaid] = useState('');

  useEffect(() => {
    if (!joined) return undefined;
    const timer = setInterval(() => setTurn((now) => (now + 1) % turns.length), 1700);
    return () => clearInterval(timer);
  }, [joined]);

  return (
    <DemoStage
      enlarge="center"
      name={huddleMeta.name}
      settings={
        <>
          <label className={setting.row}>
            In the room
            <select
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
              className={setting.select}
            >
              <option>1</option>
              <option>2</option>
              <option>3</option>
              <option>5</option>
            </select>
          </label>
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="relative w-75 max-w-full">
        <Huddle
          people={everyone.slice(0, count)}
          you={you}
          speaking={joined ? [turns[turn] ?? ''] : []}
          onJoin={async ({ signal }) => {
            setSaid('');
            await fakeRequest(signal, 500);
            if (fails) throw new Error('Could not connect. Try again.');
            setTurn(0);
            setJoined(true);
          }}
          onLeave={() => {
            setJoined(false);
            setSaid('');
          }}
          options={[
            {
              id: 'hand',
              label: 'Raise hand',
              icon: <Hand />,
              onSelect: () => setSaid('You raised your hand'),
            },
            {
              id: 'link',
              label: 'Copy invite link',
              icon: <Link />,
              onSelect: () => setSaid('This demo has no real link'),
            },
          ]}
        />
        <output className="absolute inset-x-0 top-full pt-3 text-center text-sm text-muted-foreground">
          {said}
        </output>
      </div>
    </DemoStage>
  );
}
