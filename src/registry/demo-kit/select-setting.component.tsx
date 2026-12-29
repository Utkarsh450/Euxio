import { useId } from 'react';
import { demoSettingStyles as setting } from './demo-stage.styles';
import { SettingLabel } from './setting-label.component';

interface SelectSettingProps<Value extends string | number> {
  label: string;
  /** When a change shows, if it does not show right away. */
  note?: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** One of several, in a menu. */
export function SelectSetting<Value extends string | number>({
  label,
  note,
  options,
  value,
  onChange,
}: SelectSettingProps<Value>) {
  const id = useId();
  return (
    <label className={setting.row}>
      <SettingLabel note={note} noteId={id}>
        {label}
      </SettingLabel>
      <select
        aria-describedby={note ? id : undefined}
        value={value}
        onChange={(event) => {
          const next = options[event.target.selectedIndex];
          if (next) onChange(next.value);
        }}
        className={setting.select}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
