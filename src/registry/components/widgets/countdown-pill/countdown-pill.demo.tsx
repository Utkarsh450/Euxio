import { useEffect, useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { CountdownPill } from './countdown-pill.component';
import { countdownPillMeta } from './countdown-pill.meta';

const inAWhile = () => Date.now() + 229_000;

export function CountdownPillDemo() {
  const [startsAt, setStartsAt] = useState(Infinity);
  // Only the browser knows the time, not the static page.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setStartsAt(inAWhile()));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <WidgetStage
      name={countdownPillMeta.name}
      size="wide"
      fixed={['corners']}
      settings={
        <button
          type="button"
          onClick={() => setStartsAt(Date.now() + 12_000)}
          className="min-h-11 cursor-pointer text-left text-sm underline underline-offset-4"
        >
          Start in 12 seconds
        </button>
      }
    >
      {(tone) => (
        <CountdownPill
          tone={tone}
          title="Standup"
          startsAt={startsAt === Infinity ? 0 : startsAt}
          joinLabel="Join"
          onJoin={() => setStartsAt(inAWhile())}
        />
      )}
    </WidgetStage>
  );
}
