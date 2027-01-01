import { describe, expect, it } from 'vitest';
import { frameworks } from './frameworks.content';
import { frameworkUsage } from './frameworks.usage';

const prop = (name: string, type: string, required = true) => ({
  name,
  type,
  required,
});

describe('the example', () => {
  it('shows only what the component needs', () => {
    expect(
      frameworkUsage(
        'toggle',
        {
          importLine: "import { Toggle } from '@/components/toggle'",
          props: [
            prop('label', 'string'),
            prop('value', 'number'),
            prop('onChange', '() => void'),
            prop('size', 'number', false),
          ],
        },
        'react',
      ),
    ).toBe(
      `import { Toggle } from './components/toggle';\n\n<Toggle\n  label="…"\n  value={value}\n  onChange={handleChange}\n/>`,
    );
  });
  it('puts children inside', () => {
    const importLine = "import { Card } from './card'";
    expect(
      frameworkUsage('card', { importLine, props: [prop('children', 'ReactNode')] }, 'react'),
    ).toMatch(/<Card>\n {2}…\n<\/Card>$/);
    expect(frameworkUsage('card', { importLine, props: [] }, 'react')).toMatch(/<Card \/>$/);
  });
});

describe('usage in other frameworks', () => {
  const source = {
    importLine: "import { Dock } from '@/components/dock'",
    props: [prop('items', 'readonly DockItem[]'), prop('onOpenChange', '(open: boolean) => void')],
  };

  it('is written the way each framework writes it', () => {
    expect(frameworkUsage('dock', source, 'next')).toMatch(
      /^'use client';[^]*'@\/components\/dock'/,
    );
    expect(frameworkUsage('dock', source, 'laravel')).toContain('resources/js/app.js');
    const vue = frameworkUsage('dock', source, 'vue');
    expect(vue).toContain(':items="items"');
    expect(vue).toContain('@open-change="handleOpenChange"');
    expect(frameworkUsage('dock', source, 'svelte')).toContain(
      '<div use:dock={{ items, onOpenChange: handleOpenChange }}></div>',
    );
    expect(frameworkUsage('dock', source, 'angular')).toContain('[component]="Dock"');
    expect(frameworkUsage('dock', source, 'vanilla')).toContain('mount(Dock, ');
    expect(frameworkUsage('dock', source, 'page')).toContain("'./components/dock/dock.js'");
  });

  it('shows where the content goes when a component wraps something', () => {
    const wrapper = { ...source, props: [prop('children', 'ReactNode')] };
    for (const { value } of frameworks)
      expect(frameworkUsage('dock', wrapper, value)).toContain('…');
  });
});
