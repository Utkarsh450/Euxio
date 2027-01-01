import { useState } from 'react';
import { TimeScrubber } from '.';

export function Example() {
  const [time, setTime] = useState(570);
  return <TimeScrubber value={time} onValueChange={setTime} />;
}
