import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { AssigneePicker } from './assignee-picker.component';
import { assigneePickerMeta } from './assignee-picker.meta';

const people = [
  { id: 'mina', name: 'Mina Okafor', detail: 'Design', colors: '#ff9a6b, #d6409f' },
  { id: 'theo', name: 'Theo Lind', detail: 'Research', colors: '#7dd3fc, #2563eb' },
  { id: 'aiko', name: 'Aiko Mori', detail: 'Engineering', colors: '#bef264, #059669' },
  { id: 'ravi', name: 'Ravi Sen', detail: 'Product', colors: '#fde68a, #ea580c' },
].map(({ colors, ...person }) => ({
  ...person,
  avatar: <span style={{ background: `radial-gradient(circle at 30% 25%, ${colors})` }} />,
}));

export function AssigneePickerDemo() {
  const [value, setValue] = useState<readonly string[]>(['mina', 'theo', 'aiko', 'ravi']);
  const [maxShown, setMaxShown] = useState(4);
  return (
    <DemoStage
      enlarge="top"
      opensOver
      name={assigneePickerMeta.name}
      settings={
        <label className={setting.row}>
          Circles shown
          <select
            value={maxShown}
            onChange={(event) => setMaxShown(Number(event.target.value))}
            className={setting.select}
          >
            <option>2</option>
            <option>3</option>
            <option>4</option>
          </select>
        </label>
      }
    >
      <AssigneePicker
        align="center"
        people={people}
        value={value}
        onValueChange={setValue}
        maxShown={maxShown}
      />
    </DemoStage>
  );
}
