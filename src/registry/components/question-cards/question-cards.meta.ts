import type { ComponentMeta } from '@/registry/demo-kit';

export const questionCardsMeta: ComponentMeta = {
  slug: 'question-cards',
  name: 'Question cards',
  description: 'One question at a time, answered with a click or a number key',
  version: '0.1.0',
  topic: 'input',
  group: 'blocks',
  height: 440,
  keywords: 'survey form quiz steps wizard onboarding agent',
  hint: 'Click an answer, or press its number.',
  round: 9,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
