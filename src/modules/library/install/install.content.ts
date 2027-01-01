import type { PaletteName } from './install.types';

/** The component the home page installs and shows. */
export const featured = {
  slug: 'slide-to-confirm',
  name: 'Slide to confirm',
  task: 'Then use SlideToConfirm in my checkout and connect it to my pay function.',
  agentResults: ['Adds slide-to-confirm to your project', 'Connects your pay function'],
};

export const palettes: readonly { value: PaletteName; label: string }[] = [
  { value: 'ember', label: 'Ember' },
  { value: 'lagoon', label: 'Lagoon' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'graphite', label: 'Graphite' },
];

export const usageCode = `import { SlideToConfirm }
  from '@/components/slide-to-confirm';

<SlideToConfirm
  label="Slide to pay $80"
  onConfirm={pay}
/>`;
