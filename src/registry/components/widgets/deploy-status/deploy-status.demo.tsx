import { useState } from 'react';
import { demoSettingStyles as setting, WidgetStage } from '@/registry/demo-kit';
import { DeployStatus } from './deploy-status.component';
import { deployStatusMeta } from './deploy-status.meta';
import type { DeployStep } from './deploy-status.types';

const names = ['Install', 'Build', 'Test', 'Preview', 'Ship'];
const length = 6;

/** Every step takes six ticks. After the last one it rests, then starts again. */
function stepsAt(tick: number, fails: boolean): DeployStep[] {
  return names.map((label, index) => {
    const spent = tick - index * length;
    const stopped = fails && tick >= 3 * length && index >= 2;
    if (spent <= 0 || (stopped && index > 2)) return { id: label, label, state: 'waiting' };
    const seconds = Math.min(length, spent) * (4 + index * 2);
    const state = stopped ? 'failed' : 'done';
    return { id: label, label, seconds, state: spent < length ? 'running' : state };
  });
}

export function DeployStatusDemo() {
  const [tick, setTick] = useState(15);
  const [fails, setFails] = useState(false);
  return (
    <WidgetStage
      name={deployStatusMeta.name}
      size="wide"
      every={420}
      onTick={() => setTick((tick + 1) % (names.length * length + 9))}
      settings={
        <label className={setting.row}>
          The test fails
          <input
            type="checkbox"
            checked={fails}
            onChange={(event) => setFails(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      {(tone) => (
        <DeployStatus
          tone={tone}
          version="v2.14"
          target="Production · main"
          steps={stepsAt(tick, fails)}
        />
      )}
    </WidgetStage>
  );
}
