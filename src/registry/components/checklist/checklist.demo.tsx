import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { Checklist } from './checklist.component';
import { useChecklist } from './checklist.hook';
import { checklistMeta } from './checklist.meta';

const first = [
  { id: 'copy', text: 'Write the release notes', done: true },
  { id: 'demo', text: 'Record a short demo', done: false },
  { id: 'price', text: 'Check the pricing page', done: false },
];

export function ChecklistDemo() {
  const { onAdd, onRemove, ...list } = useChecklist(first);
  const [editable, setEditable] = useState(true);
  return (
    <DemoStage
      enlarge="center"
      name={checklistMeta.name}
      settings={
        <label className={setting.row}>
          Add and remove
          <input
            type="checkbox"
            checked={editable}
            onChange={(event) => setEditable(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <Checklist
        label="Launch day"
        {...list}
        {...(editable && { onAdd, onRemove })}
        className="max-h-full"
      />
    </DemoStage>
  );
}
