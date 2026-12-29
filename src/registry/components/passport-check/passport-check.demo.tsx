import { useState } from 'react';
import { ChoiceSetting, DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { PassportCheck } from './passport-check.component';
import { passportCheckMeta } from './passport-check.meta';

const covers = [
  { value: '#7a1f33', label: 'Red', color: '#7a1f33' },
  { value: '#1d3a6b', label: 'Blue', color: '#1d3a6b' },
  { value: '#1f5140', label: 'Green', color: '#1f5140' },
  { value: '#26262a', label: 'Black', color: '#26262a' },
] as const;
const steps = [
  { id: 'passport', label: 'Passport', note: 'The page with your photo' },
  { id: 'face', label: 'Your face', note: 'A short look at the camera' },
  { id: 'address', label: 'Proof of address', note: 'A bill from the last 3 months' },
];

export function PassportCheckDemo() {
  const [round, setRound] = useState(0);
  const [cover, setCover] = useState<(typeof covers)[number]['value']>(covers[0].value);
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      soft
      name={passportCheckMeta.name}
      settings={
        <>
          <ChoiceSetting label="Cover" options={covers} value={cover} onChange={setCover} />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <PassportCheck
        key={round}
        cover={cover}
        person={{
          surname: 'Okafor',
          givenNames: 'Mina',
          born: '14 MAR 1994',
          expires: '09 DEC 2036',
          number: 'U4821093',
          country: 'Utopia',
          countryCode: 'UTO',
        }}
        steps={steps}
        onVerify={async (_id, { signal }) => {
          await fakeRequest(signal, 2400);
          if (fails) throw new Error('The picture is blurry. Try again with more light.');
        }}
        // The demo starts over, so it can be tried again.
        onContinue={() => setRound(round + 1)}
      />
    </DemoStage>
  );
}
