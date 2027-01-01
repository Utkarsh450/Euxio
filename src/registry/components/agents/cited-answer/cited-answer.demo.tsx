import { useState } from 'react';
import { ChatBubble, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { CitedAnswer } from './cited-answer.component';
import { citedAnswerMeta } from './cited-answer.meta';

const text = `You can cancel, but not today. The contract runs for twelve months and ends on 30 June 2027. [1] After that it goes on month by month, unless one side writes at least 60 days before. [1][3]

So the last day to write is 1 May 2027. [3] The setup fee of $1,200 is not paid back, [2] but unused seats are credited to your last invoice. [4]`;
const sources = [
  {
    title: 'Master agreement, section 9',
    site: 'Contract.pdf',
    quote:
      '“The initial term is twelve (12) months from the start date. Thereafter this agreement renews monthly.”',
  },
  {
    title: 'Order form, line 2',
    site: 'Order form.pdf',
    quote: '“Setup and training: $1,200, one time, non-refundable.”',
  },
  {
    title: 'Master agreement, section 9.2',
    site: 'Contract.pdf, page 7',
    quote: '“Either party may end this agreement in writing with sixty (60) days’ notice.”',
  },
  {
    title: 'How credits for seats work',
    site: 'help.acme.com',
    quote: '“Seats you remove are credited to the next invoice, counted by the day.”',
    href: 'https://example.com',
  },
];

export function CitedAnswerDemo() {
  const [count, setCount] = useState(4);
  return (
    <DemoStage
      soft
      name={citedAnswerMeta.name}
      settings={<RangeSetting label="Sources" min={0} max={4} value={count} onChange={setCount} />}
    >
      <div className="flex max-h-full w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-2xl p-1 *:shrink-0">
        <ChatBubble>Can we cancel the Acme contract early?</ChatBubble>
        <CitedAnswer text={text} sources={sources.slice(0, count)} />
      </div>
    </DemoStage>
  );
}
