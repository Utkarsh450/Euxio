import { useState } from 'react';
import { DatePicker } from '.';

export function Example() {
  const [day, setDay] = useState<string | null>('2026-12-26');
  return <DatePicker value={day} onValueChange={setDay} />;
}
