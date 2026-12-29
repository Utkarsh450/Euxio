import { useId } from 'react';
import { demoSettingStyles as setting } from './demo-stage.styles';
import { SettingLabel } from './setting-label.component';

interface SwitchSettingProps {
  label: string;
  /** When a change shows, if it does not show right away. */
  note?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** On or off. */
export function SwitchSetting({ label, note, checked, onChange }: SwitchSettingProps) {
  const id = useId();
  return (
    <label className={setting.row}>
      <SettingLabel note={note} noteId={id}>
        {label}
      </SettingLabel>
      <input
        type="checkbox"
        aria-describedby={note ? id : undefined}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={setting.checkbox}
      />
    </label>
  );
}
