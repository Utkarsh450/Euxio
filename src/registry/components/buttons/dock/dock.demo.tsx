import { Calendar, Camera, House, Mail, Music } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Dock } from './dock.component';
import { dockMeta } from './dock.meta';

const apps = [
  { id: 'home', label: 'Home', icon: <House /> },
  { id: 'mail', label: 'Mail', icon: <Mail /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar /> },
  { id: 'camera', label: 'Camera', icon: <Camera /> },
  { id: 'music', label: 'Music', icon: <Music /> },
];

export function DockDemo() {
  const [current, setCurrent] = useState('home');
  const [count, setCount] = useState(5);
  return (
    <DemoStage
      name={dockMeta.name}
      settings={<RangeSetting label="Icons" min={2} max={5} value={count} onChange={setCount} />}
    >
      <Dock
        label="Apps"
        current={current}
        items={apps.slice(0, count).map((app) => ({ ...app, onSelect: () => setCurrent(app.id) }))}
      />
    </DemoStage>
  );
}
