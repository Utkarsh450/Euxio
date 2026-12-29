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
  { value: '#4f46e5', label: 'Indigo', color: '#4f46e5' },
  { value: '#0f766e', label: 'Teal', color: '#0f766e' },
  { value: '#c2410c', label: 'Orange', color: '#c2410c' },
  { value: '#be185d', label: 'Pink', color: '#be185d' },
] as const;
const all = [
  { id: 'devices', label: '2 old devices', note: 'Last used a year ago', action: 'Sign out' },
  { id: 'password', label: 'Password used twice', note: 'Also on another site', action: 'Change' },
  { id: 'recovery', label: 'No recovery email', action: 'Add' },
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
