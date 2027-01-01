import { expect, it } from 'vitest';
import { componentIn, filesFor, withEarlyFiles } from './early-demos';

const manifest = {
  'src/registry/components/buttons/dock/dock.demo.tsx': {
    file: 'assets/dock.js',
    imports: ['_loop'],
  },
  _loop: { file: 'assets/loop.js', imports: ['_cn', '_loop'] },
  _cn: { file: 'assets/cn.js' },
  _other: { file: 'assets/other.js' },
};

it('finds which component a page shows', () => {
  expect(componentIn('<link rel="alternate" href="https://name.com/components/dock.md"/>')).toBe(
    'dock',
  );
  expect(componentIn('<title>Pricing</title>')).toBeNull();
});

it('collects everything a demo needs, also when files need each other', () => {
  expect(filesFor('dock', manifest)).toEqual(['assets/dock.js', 'assets/loop.js', 'assets/cn.js']);
  expect(filesFor('unknown', manifest)).toEqual([]);
});

it('asks for each file once', () => {
  const page = '<head><link rel="modulepreload" href="/assets/cn.js"/></head><body></body>';
  const html = withEarlyFiles(page, ['assets/dock.js', 'assets/cn.js']);
  expect(html).toContain('<link rel="modulepreload" href="/assets/dock.js"/></head>');
  expect(html.match(/cn\.js/g)).toHaveLength(1);
  expect(withEarlyFiles(html, ['assets/dock.js', 'assets/cn.js'])).toBe(html);
});
