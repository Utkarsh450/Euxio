import { WifiHighIcon } from '@phosphor-icons/react/dist/csr/WifiHigh';
import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { SwitchWidget } from './switch-widget.component';
import { switchWidgetMeta } from './switch-widget.meta';

export function SwitchWidgetDemo() {
  const [on, setOn] = useState(true);
  return (
    <WidgetStage name={switchWidgetMeta.name} size="small" tone="paper">
      {(tone) => (
        <SwitchWidget
          tone={tone}
          icon={<WifiHighIcon weight="bold" />}
          label="Wi-Fi"
          detail="Studio"
          on={on}
          onChange={setOn}
        />
      )}
    </WidgetStage>
  );
}
