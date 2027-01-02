import { useMemo, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { LivingNav } from './living-nav.component';
import { livingNavMeta } from './living-nav.meta';
import type { NavPlace } from './living-nav.types';

const all: readonly NavPlace[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'find', label: 'Find', icon: 'search' },
  { value: 'loved', label: 'Loved', icon: 'heart' },
  { value: 'news', label: 'News', icon: 'bell' },
  { value: 'me', label: 'Me', icon: 'person' },
];

export function LivingNavDemo() {
  const [count, setCount] = useState(5);
  const places = useMemo(() => all.slice(0, count), [count]);
  return (
    <DemoStage
      enlarge="center"
      name={livingNavMeta.name}
      settings={
        <RangeSetting label="Places" min={3} max={5} step={1} value={count} onChange={setCount} />
      }
    >
      <LivingNav key={count} places={places} label="Example" />
    </DemoStage>
  );
}
