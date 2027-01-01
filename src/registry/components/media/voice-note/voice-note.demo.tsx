import { useEffect, useRef, useState } from 'react';
import { demoSettingStyles as setting, DemoStage, SelectSetting } from '@/registry/demo-kit';
import { captureMicrophone } from './voice-note.capture';
import { VoiceNote } from './voice-note.component';
import { voiceNoteMeta } from './voice-note.meta';
import { captureSample } from './voice-note.sample';
import type { VoiceNoteActions } from './voice-note.types';

const DEMO_MS = 2600;

const limits = [
  { value: 5, label: '5 seconds' },
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
];

export function VoiceNoteDemo() {
  const actionsRef = useRef<VoiceNoteActions>(null);
  const demoRunning = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [useSample, setUseSample] = useState(false);
  const [maxDuration, setMaxDuration] = useState(60);

  // The play button records a sample tune, so nobody has to share a microphone.
  useEffect(() => {
    if (!playing) return undefined;
    const stop = () => actionsRef.current?.stop();
    demoRunning.current = true;
    actionsRef.current?.discard();
    const begin = setTimeout(() => actionsRef.current?.start(), 200);
    const end = setTimeout(() => {
      stop();
      setPlaying(false);
    }, DEMO_MS);
    return () => {
      clearTimeout(begin);
      clearTimeout(end);
      stop();
      demoRunning.current = false;
    };
  }, [playing]);

  return (
    <DemoStage
      name={voiceNoteMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <label className={setting.row}>
            Use a sample sound
            <input
              type="checkbox"
              checked={useSample}
              onChange={(event) => setUseSample(event.target.checked)}
              className={setting.checkbox}
            />
          </label>
          <SelectSetting
            label="Time limit"
            note="Counts when you record"
            options={limits}
            value={maxDuration}
            onChange={setMaxDuration}
          />
          <p className="text-muted-foreground">Recordings stay in your browser.</p>
        </>
      }
    >
      <VoiceNote
        actionsRef={actionsRef}
        maxDuration={maxDuration}
        capture={() => (useSample || demoRunning.current ? captureSample() : captureMicrophone())}
      />
    </DemoStage>
  );
}
