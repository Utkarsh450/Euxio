import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { QuestionCards } from './question-cards.component';
import { questionCardsMeta } from './question-cards.meta';

const questions = [
  {
    id: 'trip',
    title: 'What kind of trip is it?',
    options: [
      { id: 'sea', label: 'By the sea', hint: 'Swim, read, repeat' },
      { id: 'peaks', label: 'In the mountains', hint: 'Long walks, cold air' },
      { id: 'city', label: 'In a city', hint: 'Food, art and late nights' },
    ],
  },
  {
    id: 'must',
    title: 'What can’t be missing?',
    multiple: true,
    options: [
      { id: 'food', label: 'Great food' },
      { id: 'quiet', label: 'Peace and quiet' },
      { id: 'music', label: 'Live music' },
      { id: 'nature', label: 'Nature close by' },
    ],
  },
  {
    id: 'long',
    title: 'How long do you have?',
    options: [
      { id: 'weekend', label: 'A weekend' },
      { id: 'week', label: 'A full week' },
    ],
  },
];

export function QuestionCardsDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      name={questionCardsMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <QuestionCards
        label="Plan a trip"
        questions={questions}
        submitLabel="Plan my trip"
        doneText="Your trip is on its way"
        onAnswer={async (_, { signal }) => {
          await fakeRequest(signal);
          if (fails) throw new Error('The answers were not sent.');
        }}
      />
    </DemoStage>
  );
}
