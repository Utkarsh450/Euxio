import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { TagPicker } from './tag-picker.component';
import { tagPickerMeta } from './tag-picker.meta';

const colors = ['#4d7cdc', '#ec4899', '#f59e0b', '#22c55e', '#8b5cf6', '#ef4444', '#06b6d4'];
const names = ['Design', 'Marketing', 'Ideas', 'Launch', 'Research', 'Urgent', 'Mobile'];
const start = names.map((label, index) => ({
  id: label.toLowerCase(),
  label,
  color: colors[index] ?? '#4d7cdc',
}));

export function TagPickerDemo() {
  const [options, setOptions] = useState(start);
  const [value, setValue] = useState<readonly string[]>(['design', 'marketing', 'launch']);
  const [canCreate, setCanCreate] = useState(true);
  return (
    <DemoStage
      opensOver
      enlarge="top"
      name={tagPickerMeta.name}
      settings={
        <label className={setting.row}>
          People can make new tags
          <input
            type="checkbox"
            checked={canCreate}
            onChange={(event) => setCanCreate(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <TagPicker
        options={options}
        value={value}
        onValueChange={setValue}
        {...(canCreate && {
          onCreate: (label: string) => {
            const id = `new-${options.length}`;
            const color = colors[options.length % colors.length] ?? '#4d7cdc';
            setOptions([...options, { id, label, color }]);
            setValue([...value, id]);
          },
        })}
        className="max-w-80 @2xl:max-w-lg"
      />
    </DemoStage>
  );
}
