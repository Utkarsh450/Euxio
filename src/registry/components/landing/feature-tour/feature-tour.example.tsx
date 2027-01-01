import { useState } from 'react';
import { FeatureTour } from '.';

export function Example() {
  const [step, setStep] = useState<number | null>(null);
  return (
    <FeatureTour
      steps={[{ target: 'start', title: 'Start here', text: 'One step.' }]}
      step={step}
      onStepChange={setStep}
    >
      <button type="button" data-tour="start" onClick={() => setStep(0)}>
        Show me
      </button>
    </FeatureTour>
  );
}
