import { SlidersHorizontal } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDismiss } from '@/registry/core/dismiss';
import { useDemoPlace } from './demo-place';
import { DemoPlayButton } from './demo-play-button.component';
import { demoStageStyles as styles } from './demo-stage.styles';
import type { TryOutKind } from './try-out';
import { useTryOut } from './try-out.hook';

interface DemoStageProps {
  name: string;
  playing?: boolean;
  /** Leave out when the demo has nothing to play by itself. */
  onPlayingChange?: (playing: boolean) => void;
  settings: ReactNode;
  /** For demos with a menu: it may open over the edge, so the card can stay small. */
  opensOver?: boolean;
  /** For small components: shows them larger on their own page. With "top" there is room for a list below. */
  enlarge?: 'center' | 'top';
  /** For backgrounds: the demo reaches every edge. */
  fill?: boolean;
  /** For white cards: their small pictures get a plain background. On its own page nothing changes. */
  soft?: boolean;
  /** For settings that only show while the demo is in use: how it shows itself after a change. */
  tryOut?: TryOutKind;
  children: ReactNode;
}

/** The frame around every live demo: a play button and settings. */
export function DemoStage(props: DemoStageProps) {
  return useDemoPlace() ? <LargeStage {...props} /> : <SmallStage {...props} />;
}

const rootClass = (base: string, opensOver: boolean) =>
  opensOver ? base : `${base} ${styles.clipped}`;

/** On a component's own page. The settings are always open, in the place the page gives them. */
function LargeStage({
  name,
  playing = false,
  onPlayingChange,
  settings,
  opensOver = false,
  enlarge,
  fill,
  soft = false,
  tryOut,
  children,
}: DemoStageProps) {
  const place = useDemoPlace();
  const { stage, onChange } = useTryOut(tryOut, place?.settings ?? null);
  return (
    <div data-soft={soft} onChange={onChange} className={rootClass(styles.large, opensOver)}>
      <div ref={stage} className={styles.container}>
        <div className={fill ? styles.fill : styles.stage}>
          {enlarge ? <div className={styles[enlarge]}>{children}</div> : children}
        </div>
      </div>
      {onPlayingChange && (
        <div className={styles.largeBar}>
          <DemoPlayButton name={name} playing={playing} onPlayingChange={onPlayingChange} />
        </div>
      )}
      {place?.settings && createPortal(settings, place.settings)}
    </div>
  );
}

/** In a card. The settings open over the demo. */
function SmallStage({
  name,
  playing = false,
  onPlayingChange,
  settings,
  opensOver = false,
  fill,
  children,
}: DemoStageProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const tools = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useDismiss(open, tools, (reason) => {
    setOpen(false);
    if (reason === 'escape') toggle.current?.focus();
  });

  return (
    <div data-stage="" className={rootClass(styles.root, opensOver)}>
      <div className={fill ? styles.fill : styles.stage}>{children}</div>
      <div ref={tools}>
        <div className={styles.bar}>
          {onPlayingChange && (
            <DemoPlayButton name={name} playing={playing} onPlayingChange={onPlayingChange} />
          )}
          <button
            ref={toggle}
            type="button"
            aria-label={`${name} settings`}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
            className={styles.button}
          >
            <span className={styles.face}>
              <SlidersHorizontal aria-hidden className={styles.icon} />
            </span>
          </button>
        </div>
        <div id={id} hidden={!open} className={styles.settings}>
          {settings}
        </div>
      </div>
    </div>
  );
}
