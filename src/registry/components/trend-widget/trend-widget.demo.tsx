import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { TrendWidget } from './trend-widget.component';
import { trendWidgetMeta } from './trend-widget.meta';

export function TrendWidgetDemo() {
  const [history, setHistory] = useState([48, 51, 47, 55, 58, 56, 65]);
  return (
    <WidgetStage
      name={trendWidgetMeta.name}
      size="small"
      tone="graphite"
      every={2200}
      onTick={() => {
        const now = history.at(-1) ?? 50;
        const next = now + (55 - now) * 0.25 + (Math.random() - 0.5) * 24;
        setHistory([...history.slice(1), Math.round(Math.min(98, Math.max(6, next)))]);
      }}
    >
      {(tone) => (
        <TrendWidget
          tone={tone}
          label="Performance"
          period="In the past 7 days"
          history={history}
        />
      )}
    </WidgetStage>
  );
}
