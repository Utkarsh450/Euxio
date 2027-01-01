import { PausePlan } from '.';

export function Example() {
  return (
    <PausePlan plan="Pro" price={12} nextCharge="2027-01-14" paused={0} onPausedChange={() => {}} />
  );
}
