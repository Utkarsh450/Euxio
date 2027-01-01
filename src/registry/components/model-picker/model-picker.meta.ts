import type { ComponentMeta } from '@/registry/demo-kit';

export const modelPickerMeta: ComponentMeta = {
  slug: 'model-picker',
  name: 'Model picker',
  description: 'Choose a model by how fast, how clever and how costly it is',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'llm select choose ai compare speed cost',
  hint: 'Choose another model, also with the arrow keys.',
  round: 31,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
