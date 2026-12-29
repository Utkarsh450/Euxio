import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage, fakeRequest } from '@/registry/demo-kit';
import { OneTimeCode } from './one-time-code.component';
import { oneTimeCodeMeta } from './one-time-code.meta';

const DIGITS = '482159';

export function OneTimeCodeDemo() {
  const [length, setLength] = useState(4);
  const [round, setRound] = useState(0);
  const answer = DIGITS.slice(0, length);

  return (
    <DemoStage
      enlarge="center"
      name={oneTimeCodeMeta.name}
      settings={
        <>
          <label className={setting.row}>
            Digits
            <select
              value={length}
              onChange={(event) => setLength(Number(event.target.value))}
              className={setting.select}
            >
              <option value={4}>4</option>
              <option value={6}>6</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => setRound(round + 1)}
            className="min-h-9 w-full cursor-pointer rounded-lg bg-secondary px-3 text-secondary-foreground"
          >
            Start over
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center">
        <p className="mb-5 text-sm text-muted-foreground">
          Try <span className="font-semibold text-foreground tabular-nums">{answer}</span>, or a
          wrong code
        </p>
        <OneTimeCode
          key={`${length}-${round}`}
          length={length}
          onComplete={async (code, { signal }) => {
            await fakeRequest(signal, 900);
            if (code !== answer) throw new Error('Wrong code. Try again.');
          }}
        />
      </div>
    </DemoStage>
  );
}
