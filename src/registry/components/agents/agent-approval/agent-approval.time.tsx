import { useState } from 'react';
import { clockText } from './agent-approval.logic';
import { agentApprovalStyles as styles } from './agent-approval.styles';

/** The time that is left, as a ring that empties and as a clock. */
export function TimeLeft({ seconds }: { seconds: number }) {
  // The most it has ever been is a full ring. A longer deadline fills it again.
  const [all, setAll] = useState(seconds);
  if (seconds > all) setAll(seconds);
  const left = all > 0 ? Math.min(1, Math.max(0, seconds / all)) : 0;
  return (
    <span className={styles.time}>
      <svg aria-hidden viewBox="0 0 14 14" fill="none" strokeWidth="2" className={styles.ring}>
        <circle cx="7" cy="7" r="5.5" className={styles.ringTrack} />
        <circle
          cx="7"
          cy="7"
          r="5.5"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - left}
          className={styles.ringLeft}
        />
      </svg>
      <span role="timer" aria-label="Time left">
        {clockText(seconds)}
      </span>
    </span>
  );
}
