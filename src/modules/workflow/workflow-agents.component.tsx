import { Check, Pause, Play, SquareTerminal } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { agentsStyles as styles } from './workflow-agents.styles';

const icon = 'size-5';
const claude = <BrandIcon name="claude" className={`${icon} text-[#d97757]`} />;
const cursor = <BrandIcon name="cursor" className={icon} />;
const codex = <SquareTerminal className={`${icon} text-link`} />;
const copilot = <BrandIcon name="githubcopilot" className={icon} />;
const github = <BrandIcon name="github" className={icon} />;

/**
 * Each logo is there twice, on opposite sides. The lower half fades out, so one of the two
 * always shows.
 */
const rings: readonly { size: number; start: number; logos: readonly ReactNode[] }[] = [
  { size: 236, start: -38, logos: [claude, cursor, claude, cursor] },
  { size: 400, start: 14, logos: [codex, copilot, github, codex, copilot, github] },
  { size: 572, start: 0, logos: [] },
];

/** Coding agents circling the library. Each logo turns back, so it stays upright. */
export function WorkflowAgents() {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  return (
    <>
      <div aria-hidden data-paused={paused ? '' : undefined} className={styles.sky}>
        {rings.map(({ size, start, logos }) => (
          <div key={size} className={styles.ring} style={{ width: size, height: size }}>
            <div className={styles.spin}>
              {logos.map((logo, index) => {
                const angle = start + (index * 360) / logos.length;
                return (
                  <div key={angle} className="absolute inset-0" style={{ rotate: `${angle}deg` }}>
                    <div className={styles.planet} style={{ rotate: `${-angle}deg` }}>
                      <div className={`orbit-back ${styles.planetFace}`}>{logo}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <span aria-hidden className={styles.sun}>
        <Check className={styles.sunIcon} />
      </span>
      <button
        type="button"
        aria-label={paused ? 'Play agent animation' : 'Pause agent animation'}
        onClick={() => setPaused(!paused)}
        className={`${styles.corner} motion-reduce:hidden`}
      >
        <Icon aria-hidden className="size-3.5" />
      </button>
    </>
  );
}
