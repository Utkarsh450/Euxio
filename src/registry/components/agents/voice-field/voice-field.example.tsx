import { VoiceField } from '.';

export function Example() {
  return (
    <VoiceField
      level={() => 0.5}
      text="Hello"
      listening
      onListeningChange={() => undefined}
      seconds={3}
    />
  );
}
