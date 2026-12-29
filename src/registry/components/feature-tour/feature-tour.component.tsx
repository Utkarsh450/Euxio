import { AnimatePresence } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { TourCard } from './feature-tour.card';
import { featureTourStyles as styles } from './feature-tour.styles';
import type { FeatureTourProps } from './feature-tour.types';

/** Points at parts of your page, one after another. The page stays usable the whole time. */
export function FeatureTour({
  steps,
  step,
  onStepChange,
  onFinish,
  finishLabel = 'Done',
  className,
  children,
  ...props
}: FeatureTourProps) {
  const root = useRef<HTMLDivElement>(null);
  const current = step === null ? undefined : steps[step];

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      {children}
      <AnimatePresence>
        {step !== null && current && (
          <TourCard
            key="tour"
            root={root}
            current={current}
            index={step}
            count={steps.length}
            finishLabel={finishLabel}
            onClose={() => onStepChange(null)}
            onGo={(next) => {
              if (next < steps.length) {
                onStepChange(next);
                return;
              }
              onStepChange(null);
              onFinish?.();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
