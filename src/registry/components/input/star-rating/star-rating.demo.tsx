import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { StarRating } from './star-rating.component';
import { starRatingMeta } from './star-rating.meta';

export function StarRatingDemo() {
  const [value, setValue] = useState<number | null>(null);
  const [disabled, setDisabled] = useState(false);
  return (
    <DemoStage
      enlarge="center"
      name={starRatingMeta.name}
      settings={
        <label className={setting.row}>
          Disabled
          <input
            type="checkbox"
            checked={disabled}
            onChange={(event) => setDisabled(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <StarRating
        label="How was your stay?"
        value={value}
        onValueChange={setValue}
        disabled={disabled}
      />
    </DemoStage>
  );
}
