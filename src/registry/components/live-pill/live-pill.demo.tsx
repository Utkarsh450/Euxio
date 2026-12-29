import { ChatCircleDotsIcon } from '@phosphor-icons/react/dist/csr/ChatCircleDots';
import { CloudArrowUpIcon } from '@phosphor-icons/react/dist/csr/CloudArrowUp';
import { MicrophoneIcon } from '@phosphor-icons/react/dist/csr/Microphone';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { ToteIcon } from '@phosphor-icons/react/dist/csr/Tote';
import { TrayIcon } from '@phosphor-icons/react/dist/csr/Tray';
import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { LivePill } from './live-pill.component';
import { livePillMeta } from './live-pill.meta';

const orders = [
  {
    icon: <ToteIcon weight="fill" />,
    label: 'New order',
    title: 'Linen tote, sand',
    value: '+$49',
  },
  {
    icon: <ChatCircleDotsIcon weight="fill" />,
    label: '#launch',
    title: 'Copy looks great',
    value: 'now',
  },
  {
    icon: <MicrophoneIcon weight="fill" />,
    label: 'Microphone',
    title: 'Battery is low',
    value: '14%',
  },
  { icon: <TrayIcon weight="fill" />, label: 'Inbox', title: 'Cleared to zero', value: '0' },
];

export function LivePillDemo() {
  const [tick, setTick] = useState(0);
  const order = orders[Math.floor(tick / 3) % orders.length] ?? orders[0];
  const minutes = 9 - (Math.floor(tick / 2) % 9);
  return (
    <WidgetStage
      name={livePillMeta.name}
      size="wide"
      fixed={['corners']}
      every={900}
      onTick={() => setTick(tick + 1)}
    >
      {(tone) => (
        <div className="space-y-3">
          <LivePill
            tone={tone}
            accent="green"
            icon={<PackageIcon weight="fill" />}
            label="Courier arriving"
            title="Lens 35mm"
            value={`${minutes} min`}
          />
          {order && <LivePill tone={tone} accent="orange" {...order} />}
          <LivePill
            tone={tone}
            accent="cyan"
            icon={<CloudArrowUpIcon weight="fill" />}
            label="Backup"
            title={`${(2078 - (tick % 40) * 41).toLocaleString('en-US')} photos left`}
            progress={0.2 + (tick % 40) * 0.02}
          />
        </div>
      )}
    </WidgetStage>
  );
}
