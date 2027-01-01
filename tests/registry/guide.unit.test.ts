import { expect, it } from 'vitest';
import { writeGuide } from '../../scripts/build/registry/guide';

const item = {
  name: 'dock',
  components: ['Dock'],
  title: 'Dock',
  description: 'Icons that grow under the pointer',
  dependencies: ['motion@^15.0.3', '@scope/part@1.0.0'],
  files: [
    { target: 'components/dock/index.ts', content: '' },
    { target: 'components/interaction-core/utils/cn.ts', content: '' },
  ],
  docs: "import { Dock } from '@/components/dock'",
  meta: {
    version: '0.1.0',
    props: [
      { name: 'items', type: 'A | B', required: true, default: null, text: 'What it\nshows' },
      { name: 'size', type: 'number', required: false, default: '48', text: '' },
      { name: 'label', type: 'string', required: false, default: null, text: '' },
    ],
  },
};
const guide = writeGuide({ item, hint: 'Move over it.', packageName: 'ours' });

it('says how to install and use it', () => {
  expect(guide).toContain('npx ours add dock');
  expect(guide).toContain("import { Dock } from './components/dock';");
  expect(guide).toContain('In use: Move over it.');
  expect(guide).toContain('adds `motion`, `@scope/part`.');
});

it('keeps every prop on one line of the table', () => {
  expect(guide).toContain('| `items` | `A \\| B` | required | What it shows |');
  expect(guide).toContain('| `size` | `number` | `48` |');
  expect(guide).toContain('| `label` | `string` | optional |');
});

it('lists its own files, not the shared ones', () => {
  expect(guide).toContain('- `components/dock/index.ts`');
  expect(guide).not.toContain('cn.ts');
});
