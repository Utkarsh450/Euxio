import { describe, expect, it } from 'vitest';
import { createItem, toInstalled } from '../../scripts/build/registry/registry-item';
import { toLibraryItem } from '../../scripts/build/registry/write-library';

const files: Record<string, string> = {
  'components/buttons/chip/index.ts': "export { Chip } from './chip.component';\n",
  'components/buttons/chip/chip.component.tsx': `import { useState } from 'react';
import { Check } from 'lucide-react';
import { spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
// oxlint-disable-next-line some-rule -- ours
export const Chip = () => 'text-success';
`,
  'components/buttons/chip/chip.demo.tsx': "import { DemoStage } from '@/registry/demo-kit';\n",
  'core/utils/index.ts': "export { cn } from './cn';\n",
  'core/utils/cn.ts': "import { twMerge } from 'tailwind-merge';\nexport const cn = twMerge;\n",
  'core/motion/index.ts': "export { spring } from './motion.tokens';\n",
  'core/motion/motion.tokens.ts': 'export const spring = 1;\n',
};
const make = (extra: Record<string, string> = {}) =>
  createItem({
    meta: { slug: 'chip', name: 'Chip', description: 'A chip', version: '1.0.0' },
    folder: 'components/buttons/chip',
    read: (file) => ({ ...files, ...extra })[file] ?? null,
    versions: { 'lucide-react': '^1.0.0', 'tailwind-merge': '^3.0.0' },
  });

describe('createItem', () => {
  it('installs only what the component needs, without demos or tests', () => {
    const item = make();
    expect(item.files.map(({ target }) => target).toSorted()).toEqual([
      'components/chip/chip.component.tsx',
      'components/chip/index.ts',
      'components/interaction-core/motion/index.ts',
      'components/interaction-core/motion/motion.tokens.ts',
      'components/interaction-core/utils/cn.ts',
      'components/interaction-core/utils/index.ts',
    ]);
    expect(item.dependencies).toEqual(['lucide-react@^1.0.0', 'tailwind-merge@^3.0.0']);
    expect(item.docs).toBe("import { Chip } from '@/components/chip'");
  });

  it('leaves no trace of our own folders or lint notes', () => {
    const text = make()
      .files.map(({ content }) => content)
      .join('\n');
    expect(text).not.toMatch(/@\/registry|oxlint/);
    expect(text).toContain("from '../interaction-core/motion'");
    expect(text).toContain("from '../interaction-core/utils'");
  });

  it('refuses code that would not work in another project', () => {
    const broken = { 'components/buttons/chip/index.ts': "export { x } from '@/shared/lib/x';\n" };
    expect(() => make(broken)).toThrow('which is not installed');
    const unknown = { 'components/buttons/chip/index.ts': "export { x } from 'left-pad';\n" };
    expect(() => make(unknown)).toThrow('not in package.json');
  });
});

it('marks only browser code for the browser', () => {
  const file = 'components/buttons/chip/a.ts';
  expect(toInstalled(file, "import { useState } from 'react';\n")).toMatch(/^'use client';/);
  expect(toInstalled(file, "import type { Ref } from 'react';\n")).not.toContain('use client');
});

it('gives the package paths that start inside the components folder', () => {
  const item = toLibraryItem(make());
  expect(item.files.map(({ target }) => target)).toContain('chip/chip.component.tsx');
  expect(item.usage).toBe("import { Chip } from './components/chip'");
  expect(item).not.toHaveProperty('meta');
});
