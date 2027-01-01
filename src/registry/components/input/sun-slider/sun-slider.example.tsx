import { useState } from 'react';
import { SunSlider } from '.';

export function Example() {
  const [time, setTime] = useState(570);
  return <SunSlider label="Alarm" value={time} onValueChange={setTime} />;
}
