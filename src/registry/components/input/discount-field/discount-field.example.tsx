import { useState } from 'react';
import { DiscountField } from '.';

export function Example() {
  const [code, setCode] = useState<string | null>(null);
  return (
    <DiscountField
      discount={code ? { code, label: '10% off' } : null}
      onApply={setCode}
      onRemove={() => setCode(null)}
    />
  );
}
