import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { LiveStream } from './live-stream.component';
import { liveStreamMeta } from './live-stream.meta';

const start = [
  12_409, 12_380, 12_440, 12_395, 12_430, 12_520, 12_470, 12_455, 12_490, 12_410, 12_380, 12_440,
  12_400, 12_430, 12_510, 12_560, 12_540, 12_640, 12_690, 12_727,
];

export function LiveStreamDemo() {
  const [history, setHistory] = useState(start);
  return (
    <WidgetStage
      name={liveStreamMeta.name}
      size="wide"
      every={1400}
      onTick={() => {
        const now = history.at(-1) ?? 0;
        // Drifts back to the middle, so it never runs away.
        const next = Math.round(now + (12_600 - now) * 0.12 + (Math.random() - 0.45) * 190);
        setHistory([...history.slice(1), next]);
      }}
    >
      {(tone) => (
        <LiveStream
          title="Studio stream"
          tone={tone}
          history={history}
          peak={Math.max(14_200, ...history)}
        />
      )}
    </WidgetStage>
  );
}
