import { useState } from 'react';
import { DemoStage, SwitchSetting } from '@/registry/demo-kit';
import { DatePicker } from './date-picker.component';
import { datePickerMeta } from './date-picker.meta';

const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

export function DatePickerDemo() {
  const [value, setValue] = useState<string | null>(null);
  const [workdays, setWorkdays] = useState(false);
  const [sunday, setSunday] = useState(false);
  return (
    <DemoStage
      enlarge="top"
      opensOver
      name={datePickerMeta.name}
      settings={
        <>
          <SwitchSetting
            label="Workdays only"
            note="Open the calendar to see it"
            checked={workdays}
            onChange={setWorkdays}
          />
          <SwitchSetting
            label="Week starts on Sunday"
            note="Open the calendar to see it"
            checked={sunday}
            onChange={setSunday}
          />
        </>
      }
    >
      <DatePicker
        align="center"
        label="Due date"
        placeholder="Pick a due date"
        value={value}
        onValueChange={setValue}
        weekStartsOn={sunday ? 0 : 1}
        {...(workdays && { isUnavailable: isWeekend })}
      />
    </DemoStage>
  );
}
