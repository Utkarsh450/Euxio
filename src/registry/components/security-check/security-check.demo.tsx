import { useState } from 'react';
import {
  ChoiceSetting,
  DemoStage,
  fakeRequest,
  OutcomeSetting,
  RangeSetting,
} from '@/registry/demo-kit';
import { SecurityCheck } from './security-check.component';
import { securityCheckMeta } from './security-check.meta';

const colors = [
  { value: 'var(--color-success)', label: 'Green', color: 'var(--color-success)' },
  { value: 'var(--color-foreground)', label: 'Ink', color: 'var(--color-foreground)' },
  { value: '#2f7cf6', label: 'Blue', color: '#2f7cf6' },
  { value: '#e8590c', label: 'Orange', color: '#e8590c' },
] as const;
const all = [
  {
    id: 'devices',
    label: '2 devices you no longer use',
    note: 'iPhone 11 and a Windows PC, last used in 2025',
    action: 'Sign out',
  },
  { id: 'password', label: 'Old password', note: 'Changed 3 years ago', action: 'Change' },
  { id: 'recovery', label: 'No recovery email', note: 'You could lose the account', action: 'Add' },
  { id: 'step', label: 'Second step is off', action: 'Turn on' },
  { id: 'apps', label: '1 app you don’t use', action: 'Remove' },
];

export function SecurityCheckDemo() {
  const [solved, setSolved] = useState<readonly string[]>([]);
  const [count, setCount] = useState(3);
  const [color, setColor] = useState<(typeof colors)[number]['value']>(colors[0].value);
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      soft
      name={securityCheckMeta.name}
      settings={
        <>
          <RangeSetting
            label="Problems"
            min={1}
            max={5}
            value={count}
            onChange={(next) => {
              setCount(next);
              setSolved([]);
            }}
          />
          <ChoiceSetting label="Shield" options={colors} value={color} onChange={setColor} />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <SecurityCheck
        account="mina@acme.com"
        issues={all.slice(0, count)}
        solved={solved}
        onSolvedChange={setSolved}
        color={color}
        onSolve={async (_id, { signal }) => {
          await fakeRequest(signal, 900);
          if (fails) throw new Error('That didn’t work. Try again.');
        }}
      />
    </DemoStage>
  );
}
