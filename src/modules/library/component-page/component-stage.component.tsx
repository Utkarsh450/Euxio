import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { ShowcaseDemo } from '@/modules/library/showcase';
import { DemoPlaceContext } from '@/registry/demo-kit';
import type { StageControl } from './component-look.hook';
import { componentPageStyles as styles } from './component-page.styles';

interface ComponentStageProps {
  slug: string;
  name: string;
  /** Where the settings of the demo go. */
  settings: HTMLElement | null;
  control: StageControl;
}

/** The live component, with all the room it needs. */
export function ComponentStage({ slug, name, settings, control }: ComponentStageProps) {
  const { look, round, restart } = control;
  const place = useMemo(() => ({ settings }), [settings]);
  return (
    <div
      data-stage=""
      data-backdrop={look.backdrop}
      data-theme={look.theme === 'page' ? undefined : look.theme}
      className={styles.stage}
    >
      <DemoPlaceContext value={place}>
        <div style={{ width: `${look.width}%` }} className={styles.room}>
          <ShowcaseDemo key={round} slug={slug} name={name} />
        </div>
      </DemoPlaceContext>
      <div className={styles.replay}>
        <button
          type="button"
          aria-label={`Restart ${name}`}
          title="Restart"
          onClick={restart}
          className={styles.replayButton}
        >
          <span className={styles.replayFace}>
            <RotateCcw
              aria-hidden
              style={{ transform: `rotate(${round * -360}deg)` }}
              className={styles.replayIcon}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
