import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { AgendaWidget } from './agenda-widget.component';
import { agendaWidgetMeta } from './agenda-widget.meta';

const events = [
  { id: 'review', title: 'Design review', from: 600, to: 690 },
  { id: 'lunch', title: 'Team lunch', from: 780, to: 840 },
];

export function AgendaWidgetDemo() {
  const [now, setNow] = useState(630);
  return (
    <WidgetStage
      name={agendaWidgetMeta.name}
      size="wide"
      tone="paper"
      every={600}
      onTick={() => setNow(now >= 860 ? 590 : now + 4)}
    >
      {(tone) => <AgendaWidget tone={tone} weekday="Friday" day={18} events={events} now={now} />}
    </WidgetStage>
  );
}
