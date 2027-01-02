import { VoiceEdge } from '.';

export function Example() {
  return (
    <VoiceEdge state="listening" level={() => 0.5} className="p-6">
      Say something
    </VoiceEdge>
  );
}
