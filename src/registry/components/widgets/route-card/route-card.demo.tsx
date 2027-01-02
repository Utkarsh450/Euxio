import { useState } from 'react';
import { DemoStage, RangeSetting, useDemoTicks } from '@/registry/demo-kit';
import { RouteCard } from './route-card.component';
import { routeCardMeta } from './route-card.meta';
import type { RouteLeg, RoutePoint } from './route-card.types';
import { pointsOf, wayLength } from './route-card.way';

const start: RoutePoint = [0, -40];
const legs: readonly RouteLeg[] = [
  { to: [0, 170], street: 'Harbour Street' },
  { to: [150, 170], street: 'Mill Lane' },
  { to: [150, 340], street: 'Station Road' },
  { to: [-70, 340], street: 'Orchard Way' },
  { to: [-70, 520], street: 'Hill Street' },
];
const streets: readonly (readonly [RoutePoint, RoutePoint])[] = [
  ...[-310, -190, -70, 0, 150, 262, 390].map(
    (x, i) =>
      [
        [x, -160],
        [x + (i % 3) * 14 - 14 * Number(x === 0 || x === 150 || x === -70) * (i % 3), 760],
      ] as const,
  ),
  ...[-70, 50, 170, 262, 340, 430, 520, 640].map(
    (y) =>
      [
        [-420, y],
        [520, y],
      ] as const,
  ),
  [
    [-310, 50],
    [262, 640],
  ],
];
const length = wayLength(pointsOf(start, legs));

export function RouteCardDemo() {
  const [travelled, setTravelled] = useState(70);
  const [speed, setSpeed] = useState(50);
  const stage = useDemoTicks(500, () =>
    // After a short stay at the end it begins again.
    setTravelled((now) => (now > length + 60 ? 0 : now + speed / 7.2)),
  );
  const left = Math.max(0, length - travelled);
  return (
    <DemoStage
      name={routeCardMeta.name}
      settings={
        <RangeSetting
          label="Speed"
          min={0}
          max={120}
          step={10}
          unit=" km/h"
          value={speed}
          onChange={setSpeed}
        />
      }
    >
      <div ref={stage} className="flex w-full justify-center pt-12 @2xl:pt-0">
        <RouteCard
          start={start}
          legs={legs}
          travelled={Math.min(length, travelled)}
          streets={streets}
          minutes={Math.ceil(left / 240)}
          arrival="14:32"
          onEnd={() => setTravelled(0)}
        />
      </div>
    </DemoStage>
  );
}
