import { SwitchSetting } from './switch-setting.component';

interface OutcomeSettingProps {
  fails: boolean;
  onFailsChange: (fails: boolean) => void;
}

/** Lets visitors see the failure state too. */
export function OutcomeSetting({ fails, onFailsChange }: OutcomeSettingProps) {
  return (
    <SwitchSetting
      label="Make it fail"
      note="The next try fails"
      checked={fails}
      onChange={onFailsChange}
    />
  );
}
