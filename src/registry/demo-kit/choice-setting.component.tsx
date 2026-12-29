import { useId } from 'react';
import { demoSettingStyles as setting } from './demo-stage.styles';

interface ChoiceSettingProps<Value extends string> {
  label: string;
  /** With a color, a choice is a dot instead of a word. */
  options: readonly { value: Value; label: string; color?: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** A few choices, all in sight. */
export function ChoiceSetting<Value extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceSettingProps<Value>) {
  const id = useId();
  const isColor = options.every(({ color }) => color !== undefined);
  return (
    <div className={setting.row}>
      <span id={id}>{label}</span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        data-colors={isColor ? '' : undefined}
        className={isColor ? setting.dots : setting.options}
      >
        {options.map((option) => (
          <label
            key={option.value}
            title={isColor ? option.label : undefined}
            className={isColor ? setting.dot : setting.option}
          >
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className={setting.radio}
            />
            {isColor ? (
              <>
                <span className="sr-only">{option.label}</span>
                <span aria-hidden style={{ background: option.color }} />
              </>
            ) : (
              option.label
            )}
          </label>
        ))}
      </div>
    </div>
  );
}
