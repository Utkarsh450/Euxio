import type { ComponentMeta } from '@/registry/demo-kit';

export const nodeEditorMeta: ComponentMeta = {
  slug: 'node-editor',
  name: 'Node editor',
  description: 'Cards with wires that hang and swing. Pull one into the open to add the next card',
  version: '0.1.0',
  group: 'blocks',
  height: 480,
  keywords: 'workflow builder graph automation canvas connect flowchart pipeline zapier no code',
  hint: 'Pull a wire from a dot into the open, or throw the board.',
  round: 34,
  workspace: true,
  preview: { at: [0.02, 0.05], plain: true },
};
