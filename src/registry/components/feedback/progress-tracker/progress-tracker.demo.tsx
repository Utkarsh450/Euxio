import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { ProgressTracker } from './progress-tracker.component';
import { progressTrackerMeta } from './progress-tracker.meta';

const names = ['Cart', 'Address', 'Payment', 'Review'];
const button =
  'min-h-11 cursor-pointer rounded-full px-5 text-sm font-medium transition active:scale-97 disabled:cursor-not-allowed disabled:opacity-40';

export function ProgressTrackerDemo() {
  const [current, setCurrent] = useState(1);
  const [reached, setReached] = useState(1);
  const [declined, setDeclined] = useState(false);

  function goTo(step: number) {
    setCurrent(step);
    setReached(Math.max(reached, step));
  }

  return (
    <DemoStage
      enlarge="center"
      name={progressTrackerMeta.name}
      settings={
        <label className={setting.row}>
          Card declined
          <input
            type="checkbox"
            checked={declined}
            onChange={(event) => setDeclined(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <div className="flex w-full max-w-90 flex-col items-center gap-6 rounded-2xl bg-card px-3 py-5 @2xl:max-w-xl">
        <ProgressTracker
          label="Checkout"
          current={current}
          reached={reached}
          onStepSelect={goTo}
          steps={names.map((label) => ({
            id: label,
            label,
            ...(declined && label === 'Payment' && { problem: 'Card declined' }),
          }))}
        />
        <div className="flex gap-2">
          <button
            type="button"
            disabled={current === 0}
            onClick={() => goTo(current - 1)}
            className={`${button} bg-secondary text-secondary-foreground`}
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => {
              if (current < names.length) goTo(current + 1);
              else {
                setCurrent(0);
                setReached(0);
              }
            }}
            className={`${button} min-w-28 bg-foreground text-background`}
          >
            {current < names.length - 1
              ? 'Continue'
              : current < names.length
                ? 'Place order'
                : 'Start over'}
          </button>
        </div>
      </div>
    </DemoStage>
  );
}
