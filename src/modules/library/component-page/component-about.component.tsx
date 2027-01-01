import { RotateCcw } from 'lucide-react';
import type { Ref } from 'react';
import type { Kind } from '@/modules/library/showcase';
import { ComponentDetails } from './component-details.component';
import { ComponentLook } from './component-look.component';
import type { StageControl } from './component-look.hook';
import type { useComponentSource } from './component-page.hook';
import { componentPageStyles as styles } from './component-page.styles';
import { ComponentPart } from './component-part.component';
import { ComponentRelated } from './component-related.component';
import { ComponentSourceGate } from './component-source-gate.component';

type Source = ReturnType<typeof useComponentSource>;

/** What comes with the component. */
export function ComponentFacts({ source }: { source: Source }) {
  return (
    <ComponentPart title="Details">
      <ComponentSourceGate
        state={source.state}
        onRetry={source.retry}
        quiet
        waitingClass={styles.factsWaiting}
      >
        {(files) => <ComponentDetails {...files} />}
      </ComponentSourceGate>
    </ComponentPart>
  );
}

/** What to look at next. */
export function ComponentAlike({ slug, kind }: { slug: string; kind: Kind }) {
  return (
    <ComponentPart title="Goes well with" bare>
      <ComponentRelated slug={slug} kind={kind} />
    </ComponentPart>
  );
}

interface ComponentCustomizeProps {
  hidden: boolean;
  /** Where the demo puts its own settings. It stays on the page while you read the code. */
  ref: Ref<HTMLDivElement>;
  control: StageControl;
  hasWidth: boolean;
}

/** The settings of the component first, then those of the stage. */
export function ComponentCustomize({ hidden, ref, control, hasWidth }: ComponentCustomizeProps) {
  return (
    <ComponentPart
      title="Customize"
      hidden={hidden}
      actions={
        <button type="button" onClick={control.reset} className={styles.reset}>
          <RotateCcw aria-hidden className="size-3.5" />
          Reset
        </button>
      }
    >
      <div className={styles.settings}>
        <div ref={ref} data-settings="" className="contents" />
        <ComponentLook control={control} hasWidth={hasWidth} />
      </div>
    </ComponentPart>
  );
}
