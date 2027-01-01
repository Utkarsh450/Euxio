import { LivingGlobe } from '.';

export function Example() {
  return (
    <LivingGlobe
      label="Orders"
      places={[{ id: 'rio', label: 'Rio', latitude: -23, longitude: -43 }]}
    />
  );
}
