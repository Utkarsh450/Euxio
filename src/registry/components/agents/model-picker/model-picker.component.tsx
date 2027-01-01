import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { ModelOption } from './model-picker.option';
import { modelPickerStyles as styles } from './model-picker.styles';
import type { ModelPickerProps } from './model-picker.types';

/** Models side by side with what matters. The facts are yours, so keep them up to date. */
export function ModelPicker({
  models,
  value,
  onValueChange,
  label = 'Model',
  className,
  ...props
}: ModelPickerProps) {
  const group = useId();
  return (
    <fieldset {...props} className={cn(styles.root, className)}>
      <legend className={styles.legend}>{label}</legend>
      {models.map((model) => (
        <ModelOption
          key={model.id}
          model={model}
          group={group}
          checked={model.id === value}
          onChoose={() => onValueChange(model.id)}
        />
      ))}
    </fieldset>
  );
}
