import { CalendarHeart, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { NotificationPile } from './notification-pile.component';
import { notificationPileMeta } from './notification-pile.meta';

const messages = [
  {
    id: 'mina',
    title: 'Mina sent a file',
    text: 'Launch deck, third draft',
    time: '2m',
    icon: <img loading="lazy" decoding="async" src="/people/1.webp" alt="" draggable={false} />,
  },
  {
    id: 'invite',
    title: 'Design review moved',
    text: 'Now on Friday at 4 pm',
    time: '14m',
    icon: (
      <span className="flex items-center justify-center bg-linear-to-br from-[#f0562b] to-[#d6246e] text-white">
        <CalendarHeart className="size-5" />
      </span>
    ),
  },
  {
    id: 'theo',
    title: 'Theo left a comment',
    text: 'Can we try the blue one?',
    time: '1h',
    icon: <img loading="lazy" decoding="async" src="/people/2.webp" alt="" draggable={false} />,
  },
  {
    id: 'paid',
    title: 'Invoice 1042 is paid',
    text: '$1,280 from Harbor Lights',
    time: '3h',
    icon: (
      <span className="flex items-center justify-center bg-linear-to-br from-[#0f9d76] to-[#0b7285] text-white">
        <CreditCard className="size-5" />
      </span>
    ),
  },
];

export function NotificationPileDemo() {
  const [items, setItems] = useState(messages);
  return (
    <DemoStage
      name={notificationPileMeta.name}
      settings={
        <div className={setting.row}>
          Messages
          <button
            type="button"
            onClick={() => setItems(messages)}
            className="min-h-9 cursor-pointer rounded-lg border border-input px-3"
          >
            Bring all back
          </button>
        </div>
      }
    >
      <NotificationPile
        items={items}
        onDismiss={(id) => setItems((now) => now.filter((item) => item.id !== id))}
      />
    </DemoStage>
  );
}
