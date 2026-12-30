import { useRef, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ScrollStack } from './scroll-stack.component';
import { scrollStackMeta } from './scroll-stack.meta';

const steps = [
  {
    id: 'plan',
    title: 'Plan',
    text: 'Write down what done looks like.',
    look: 'bg-[#ffd338] text-[#231a00]',
  },
  {
    id: 'build',
    title: 'Build',
    text: 'One small piece a day, no more.',
    look: 'bg-[#8fd3ff] text-[#04263d]',
  },
  {
    id: 'test',
    title: 'Test',
    text: 'Give it to someone who is in a hurry.',
    look: 'bg-[#ff9fc6] text-[#3d0520]',
  },
  {
    id: 'ship',
    title: 'Ship',
    text: 'Press the button before lunch.',
    look: 'bg-[#9be3b0] text-[#04301a]',
  },
];

export function ScrollStackDemo() {
  const [peek, setPeek] = useState(14);
  const box = useRef<HTMLElement>(null);
  return (
    <DemoStage
      name={scrollStackMeta.name}
      settings={
        <RangeSetting
          label="Peek"
          min={0}
          max={30}
          step={2}
          unit="px"
          value={peek}
          onChange={setPeek}
        />
      }
    >
      <section
        ref={box}
        // A box that scrolls has to be reachable with the keyboard.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label="Four steps, scroll to see them"
        className="relative h-72 w-full max-w-md overflow-y-auto rounded-3xl outline-none focus-visible:outline-2 focus-visible:outline-ring @2xl:h-96"
      >
        <ScrollStack
          container={box}
          peek={peek}
          top={12}
          className="px-3 pt-3 pb-24"
          cards={steps.map(({ id, title, text, look }, i) => ({
            id,
            content: (
              <div className={`flex h-52 flex-col justify-between p-6 @2xl:h-64 ${look}`}>
                <p className="text-sm font-medium tabular-nums">{i + 1} of 4</p>
                <div>
                  <p className="text-4xl font-semibold tracking-[-0.045em]">{title}</p>
                  <p className="mt-1 text-base">{text}</p>
                </div>
              </div>
            ),
          }))}
        />
      </section>
    </DemoStage>
  );
}
