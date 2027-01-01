import { WidgetStage } from '@/registry/demo-kit';
import { IncomingCall } from './incoming-call.component';
import { incomingCallMeta } from './incoming-call.meta';

export function IncomingCallDemo() {
  return (
    <WidgetStage name={incomingCallMeta.name} size="wide" fixed={['corners', 'accent']}>
      {(tone) => <IncomingCall tone={tone} name="Jonah" photo="/people/3.webp" kind="Audio call" />}
    </WidgetStage>
  );
}
