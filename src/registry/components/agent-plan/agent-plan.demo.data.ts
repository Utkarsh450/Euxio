import type { PlanStep } from './agent-plan.types';

interface Plan {
  ask: string;
  title: string;
  steps: readonly PlanStep[];
}

export const plans = {
  usual: {
    ask: 'Get the pricing page ready for Friday.',
    title: 'Launch the pricing page',
    steps: [
      { id: 'read', label: 'Read the old page', detail: 'Copy, prices and links' },
      { id: 'write', label: 'Write the new plan names' },
      { id: 'build', label: 'Build the page', detail: 'Desktop first, then phone' },
      { id: 'test', label: 'Try the checkout with a test card' },
      { id: 'tell', label: 'Send Maya the preview' },
    ],
  },
  long: {
    ask: 'Tidy up the shared disk.',
    title:
      'Move everything nobody opened in the last two years to the archive, without breaking a single link',
    steps: [
      {
        id: 'one',
        label:
          'List every file in every folder, together with the person who opened it last and all documents that link to it',
        detail:
          '/Volumes/Shared/Marketing/Campaigns/2021-2024/Final/Final-2/really-final-this-time_please-use-this-one.sketch',
      },
      { id: 'two', label: 'Ask the owners of the 214 files that more than one team still uses' },
      {
        id: 'three',
        label: 'Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichenverordnung',
      },
    ],
  },
  many: {
    ask: 'Update all 60 pages.',
    title: 'Update every page',
    steps: Array.from({ length: 60 }, (_, at) => ({
      id: `page-${at}`,
      label: `Update page ${at + 1}`,
    })),
  },
  empty: { ask: 'Let me write the plan myself.', title: 'A plan of your own', steps: [] },
} as const satisfies Record<string, Plan>;

export type PlanName = keyof typeof plans;
