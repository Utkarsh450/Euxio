import { VoiceBeads } from '.';

export function Example() {
  return (
    <VoiceBeads state="listening" level={() => 0.5} className="h-40 p-6">
      Say something
    </VoiceBeads>
  );
}
