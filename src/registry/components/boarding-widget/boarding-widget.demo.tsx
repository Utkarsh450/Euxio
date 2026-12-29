import { WidgetStage } from '@/registry/demo-kit';
import { BoardingWidget } from './boarding-widget.component';
import { boardingWidgetMeta } from './boarding-widget.meta';

export function BoardingWidgetDemo() {
  return (
    <WidgetStage name={boardingWidgetMeta.name} size="small" fixed={['accent']} tone="paper">
      {(tone) => (
        <BoardingWidget
          tone={tone}
          gate="C07"
          seat="14A"
          passenger="Mina Park"
          note="Gate closes in 14 min"
          code="JFK-CDG-14A"
        />
      )}
    </WidgetStage>
  );
}
