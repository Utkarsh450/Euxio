import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { RecorderPill } from './recorder-pill.component';
import { recorderPillMeta } from './recorder-pill.meta';

export function RecorderPillDemo() {
  const [recording, setRecording] = useState(true);
  const [tick, setTick] = useState(731 * 8);
  /** Sounds a little like speech: slow sentences with quick words in them. */
  const loud = 0.5 + 0.28 * Math.sin(tick / 9) + 0.2 * Math.sin(tick * 1.7);
  return (
    <WidgetStage
      name={recorderPillMeta.name}
      size="wide"
      fixed={['corners', 'accent']}
      every={125}
      onTick={() => {
        if (recording) setTick(tick + 1);
      }}
    >
      {(tone) => (
        <RecorderPill
          tone={tone}
          title="Podcast"
          recording={recording}
          seconds={tick / 8}
          levels={[loud, loud * 0.9 + 0.05]}
          onRecordingChange={setRecording}
        />
      )}
    </WidgetStage>
  );
}
