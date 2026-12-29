import { useSteps } from '@/shared/lib/use-steps';
import { changeStyles as styles } from './workflow-change.styles';
import { changes, MAX_RADIUS, swatches } from './workflow.content';

const durations = changes.map(() => 2400);
const corners = ['-top-1 -left-1', '-top-1 -right-1', '-bottom-1 -left-1', '-bottom-1 -right-1'];
/** The selected button, in pixels from the left: Save for a color, Cancel for a radius. */
const frames = { color: { left: -4, width: 73 }, radius: { left: 73, width: 87 } } as const;

const active = (isActive: boolean) => (isActive ? '' : undefined);

/** A small screen whose color and corners change by themselves, one at a time. */
export function WorkflowChange() {
  const { ref, step } = useSteps<HTMLDivElement>(durations, 1);
  const { color, radius, edits } = changes[step] ?? changes[0];
  const backgroundColor = color;

  return (
    <div ref={ref} aria-hidden data-step={step} className={styles.window}>
      <div className={styles.panel}>
        <div className={styles.preview}>
          <div className={styles.setting}>
            <span className={styles.toggle}>
              <span className={styles.knob} />
            </span>
            <span className={`${styles.bar} w-36`} />
          </div>
          <div className={styles.setting}>
            <span className={styles.toggleOn} style={{ backgroundColor }}>
              <span className={styles.knobOn} />
            </span>
            <span className={`${styles.bar} w-48`} />
          </div>
          <div className={styles.track}>
            <div className={styles.fill} style={{ backgroundColor }} />
          </div>
          <div className={styles.buttons}>
            <span
              className={`${styles.button} ${styles.save} w-[65px] justify-center`}
              style={{ backgroundColor, borderRadius: radius }}
            >
              Save
            </span>
            <span
              className={`${styles.button} ${styles.cancel} w-[79px] justify-center`}
              style={{ borderRadius: radius }}
            >
              Cancel
            </span>
            <span className={styles.frame} style={frames[edits]}>
              {corners.map((corner) => (
                <span key={corner} className={`${styles.corner} ${corner}`} />
              ))}
              <span className={styles.tags}>
                <span className={styles.tag}>Button</span>
                <span className={styles.tag}>
                  {edits === 'color' ? `Fill ${color.toUpperCase()}` : `Radius ${radius}`}
                </span>
              </span>
            </span>
          </div>
        </div>
        <div data-active={active(edits === 'color')} className={styles.control}>
          <span className={styles.label}>Primary</span>
          <span className={styles.swatches}>
            {swatches.map((swatch) => (
              <span
                key={swatch}
                data-active={active(swatch === color)}
                className={styles.swatch}
                style={{
                  backgroundColor: swatch,
                  color: `color-mix(in srgb, ${swatch} 35%, transparent)`,
                }}
              />
            ))}
          </span>
          <span className={styles.value}>{color.toUpperCase()}</span>
        </div>
        <div data-active={active(edits === 'radius')} className={styles.control}>
          <span className={styles.label}>Radius</span>
          <span className={styles.slider}>
            <span
              className={styles.sliderFill}
              style={{ width: `${(radius / MAX_RADIUS) * 100}%` }}
            />
            <span
              className={styles.sliderKnob}
              style={{ left: `${(radius / MAX_RADIUS) * 100}%` }}
            />
          </span>
          <span className={styles.value}>{radius}px</span>
        </div>
      </div>
    </div>
  );
}
