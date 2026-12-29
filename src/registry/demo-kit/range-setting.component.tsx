import { useId } from 'react';
import { demoSettingStyles as setting } from './demo-stage.styles';
import { SettingLabel } from './setting-label.component';

interface RangeSettingProps {
  label: string;
  /** When a change shows, if it does not show right away. */
  note?: string;
  min: number;
  max: number;
  step?: number;
  /** Stands after the number, for example "px". */
  unit?: string;
  value: number;
  onChange: (value: number) => void;
}

/** A row that is a slider from edge to edge, and says where it stands. */
export function RangeSetting({
  label,
  note,
  min,
  max,
  step = 1,
  unit = '',
  value,
  onChange,
}: RangeSettingProps) {
  const id = useId();
  const part = ((value - min) / (max - min)) * 100;
  return (
    <label className={setting.slider}>
      <span aria-hidden style={{ width: `${part}%` }} className={setting.fill}>
        <span className={setting.grip} />
      </span>
      <SettingLabel note={note} noteId={id}>
        {label}
      </SettingLabel>
      <span aria-hidden className={setting.value}>
        {value}
        {unit}
      </span>
      <input
        type="range"
        aria-describedby={note ? id : undefined}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className={setting.range}
      />
    </label>
  );
}
