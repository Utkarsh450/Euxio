import { Camera, House, MessageCircle, UserRound } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { LiquidTabs } from './liquid-tabs.component';
import { liquidTabsMeta } from './liquid-tabs.meta';

const sections = [
  { id: 'home', label: 'Home', icon: <House />, color: '#6a5cff' },
  { id: 'chat', label: 'Chat', icon: <MessageCircle />, color: '#e0457b' },
  { id: 'camera', label: 'Camera', icon: <Camera />, color: '#0b8f6a' },
  { id: 'you', label: 'You', icon: <UserRound />, color: '#c2570c' },
];

export function LiquidTabsDemo() {
  const [section, setSection] = useState('home');
  const [count, setCount] = useState(4);
  const shown = sections.slice(0, count);
  return (
    <DemoStage
      enlarge="center"
      name={liquidTabsMeta.name}
      settings={<RangeSetting label="Tabs" min={2} max={4} value={count} onChange={setCount} />}
    >
      <LiquidTabs label="Section" tabs={shown} value={section} onValueChange={setSection} />
    </DemoStage>
  );
}
