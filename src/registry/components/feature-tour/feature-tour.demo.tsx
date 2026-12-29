import { MessageCircle, Share, Star } from 'lucide-react';
import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { FeatureTour } from './feature-tour.component';
import { featureTourMeta } from './feature-tour.meta';

const steps = [
  { target: 'star', title: 'Keep it close', text: 'Starred pages stay at the top of your list.' },
  { target: 'share', title: 'Share a draft', text: 'Send a link before the page is finished.' },
  { target: 'comment', title: 'Ask for feedback', text: 'Comments stay next to the text.' },
];
const tool =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-xl bg-secondary text-secondary-foreground *:size-4.5';

export function FeatureTourDemo() {
  const [step, setStep] = useState<number | null>(null);
  const [single, setSingle] = useState(false);
  return (
    <DemoStage
      name={featureTourMeta.name}
      settings={
        <label className={setting.row}>
          Only one step
          <input
            type="checkbox"
            checked={single}
            onChange={(event) => {
              setStep(null);
              setSingle(event.target.checked);
            }}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <FeatureTour
        steps={single ? steps.slice(0, 1) : steps}
        step={step}
        onStepChange={setStep}
        className="flex h-full w-full flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-4 text-card-foreground @2xl:max-h-80 @2xl:max-w-xl @2xl:p-6"
      >
        <div className="flex gap-3">
          <button type="button" aria-label="Star" data-tour="star" className={tool}>
            <Star />
          </button>
          <button type="button" aria-label="Share" data-tour="share" className={tool}>
            <Share />
          </button>
        </div>
        <div className="flex grow flex-col items-center justify-center">
          <button
            type="button"
            onClick={() => setStep(0)}
            className="min-h-11 cursor-pointer rounded-full bg-secondary px-6 text-sm font-medium text-secondary-foreground transition active:scale-97"
          >
            Show me around
          </button>
        </div>
        <button
          type="button"
          aria-label="Comment"
          data-tour="comment"
          className={`${tool} self-end`}
        >
          <MessageCircle />
        </button>
      </FeatureTour>
    </DemoStage>
  );
}
