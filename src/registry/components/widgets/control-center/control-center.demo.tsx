import { CellSignalFullIcon } from '@phosphor-icons/react/dist/csr/CellSignalFull';
import { FlashlightIcon } from '@phosphor-icons/react/dist/csr/Flashlight';
import { SpeakerHighIcon } from '@phosphor-icons/react/dist/csr/SpeakerHigh';
import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { ControlCenter } from './control-center.component';
import { controlCenterMeta } from './control-center.meta';

export function ControlCenterDemo() {
  const [value, setValue] = useState(46);
  const [on, setOn] = useState<readonly string[]>(['signal']);
  return (
    <WidgetStage name={controlCenterMeta.name} size="small" fixed={['corners']} tone="paper">
      {(tone) => (
        <ControlCenter
          tone={tone}
          label="Volume"
          icon={<SpeakerHighIcon weight="fill" />}
          value={value}
          onValueChange={setValue}
          buttons={[
            {
              id: 'light',
              label: 'Flashlight',
              icon: <FlashlightIcon weight="fill" />,
              on: on.includes('light'),
            },
            {
              id: 'signal',
              label: 'Mobile data',
              icon: <CellSignalFullIcon weight="bold" />,
              on: on.includes('signal'),
            },
          ]}
          onToggle={(id) => setOn(on.includes(id) ? on.filter((one) => one !== id) : [...on, id])}
        />
      )}
    </WidgetStage>
  );
}
