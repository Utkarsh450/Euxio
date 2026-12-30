import { useRef, useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { Timeline } from './timeline.component';
import { timelineMeta } from './timeline.meta';

const colors = [
  { value: '#1f6bff', label: 'Blue', color: '#1f6bff' },
  { value: '#12a150', label: 'Green', color: '#12a150' },
  { value: '#ff7a1a', label: 'Orange', color: '#ff7a1a' },
] as const;
type Color = (typeof colors)[number]['value'];

/** The story of a made-up bakery. */
const items = [
  {
    id: 'cart',
    when: 'March 2019',
    title: 'A cart by the station',
    content: 'Forty loaves a day, gone before the second train.',
  },
  {
    id: 'oven',
    when: 'June 2020',
    title: 'Our own oven',
    content: (
      <>
        It took six people to carry, and one door had to go.
        <img
          src="/art/dunes.webp"
          alt=""
          className="mt-4 h-32 w-full max-w-sm rounded-2xl object-cover"
        />
      </>
    ),
  },
  {
    id: 'class',
    when: 'October 2022',
    title: 'The first bread class',
    content: 'Eight people, one flat baguette, and a waiting list since then.',
  },
  {
    id: 'second',
    when: 'Spring 2025',
    title: 'A second shop',
    content: 'On the other side of the river, with a window you can watch us through.',
  },
];

export function TimelineDemo() {
  const [color, setColor] = useState<Color>('#1f6bff');
  const box = useRef<HTMLElement>(null);
  return (
    <DemoStage
      name={timelineMeta.name}
      settings={<ChoiceSetting label="Line" options={colors} value={color} onChange={setColor} />}
    >
      <section
        ref={box}
        // A box that scrolls has to be reachable with the keyboard.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label="The story of the bakery, scroll to follow it"
        className="relative h-full w-full max-w-lg overflow-y-auto rounded-2xl outline-none focus-visible:outline-2 focus-visible:outline-ring"
      >
        <h2 className="sr-only">Our story</h2>
        <Timeline container={box} items={items} color={color} className="mx-4 my-6 w-auto pb-32" />
      </section>
    </DemoStage>
  );
}
