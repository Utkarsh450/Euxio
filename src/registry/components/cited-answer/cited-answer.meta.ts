import type { ComponentMeta } from '@/registry/demo-kit';

export const citedAnswerMeta: ComponentMeta = {
  slug: 'cited-answer',
  name: 'Cited answer',
  description:
    'An answer whose sentences show where they come from. Choose a source to see what it supports',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai chat sources citations references footnotes rag quote',
  hint: 'Press a number, or choose a source below.',
  round: 25,
  workspace: true,
};
