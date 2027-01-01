import { useRef, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ScrollWords } from './scroll-words.component';
import { scrollWordsMeta } from './scroll-words.meta';

export function ScrollWordsDemo() {
  const [faint, setFaint] = useState(0.16);
  const box = useRef<HTMLElement>(null);
  return (
    <DemoStage
      name={scrollWordsMeta.name}
      settings={
        <RangeSetting
          label="Before"
          min={0.05}
          max={0.5}
          step={0.05}
          value={faint}
          onChange={setFaint}
        />
      }
    >
      <section
        ref={box}
        // A box that scrolls has to be reachable with the keyboard.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label="Scroll to read"
        className="relative h-64 w-full max-w-2xl overflow-y-auto rounded-2xl mask-[linear-gradient(transparent,#000_16%,#000_84%,transparent)] px-2 outline-none focus-visible:outline-2 focus-visible:outline-ring @2xl:h-96"
      >
        <div className="h-[45%]" />
        <ScrollWords
          container={box}
          faint={faint}
          className="text-2xl leading-[1.25] font-semibold tracking-[-0.03em] @2xl:text-4xl"
        >
          We kept taking things away until only the work was left. No dashboards to babysit, no
          meetings about meetings. Just a quiet page, a blinking cursor, and the thing you came here
          to make.
        </ScrollWords>
        <div className="h-[60%]" />
      </section>
    </DemoStage>
  );
}
