import { afterEach, describe, expect, it, vi } from 'vitest';
import { libraryItems } from '@/modules/showcase';
import { hints } from './component-page.hints';
import { loadSource, orderFiles, shortName } from './component-page.source';

const file = (target: string) => ({ target, content: '' });

afterEach(() => vi.unstubAllGlobals());

describe('the code of a component', () => {
  it('shows the component first and shared files last', () => {
    const files = [
      file('components/interaction-core/motion/index.ts'),
      file('components/dock/dock.styles.ts'),
      file('components/dock/dock.component.tsx'),
    ];
    expect(orderFiles('dock', files).map(({ target }) => shortName('dock', target))).toEqual([
      'dock.component.tsx',
      'dock.styles.ts',
      'interaction-core/motion/index.ts',
    ]);
  });

  it('reads the install file, and says when it is missing', async () => {
    const reply = {
      docs: 'import it',
      dependencies: [],
      files: [],
      meta: { version: '1.0.0', props: [] },
    };
    const fetcher = vi.fn<() => Promise<Response>>().mockResolvedValue(Response.json(reply));
    vi.stubGlobal('fetch', fetcher);
    const { signal } = new AbortController();
    expect(await loadSource('dock', signal)).toEqual({
      version: '1.0.0',
      packages: [],
      importLine: 'import it',
      props: [],
      files: [],
    });
    expect(fetcher).toHaveBeenCalledWith('/r/dock.json', { signal });
    fetcher.mockResolvedValue(new Response('', { status: 404 }));
    await expect(loadSource('nope', signal)).rejects.toThrow('nope: 404');
  });
});

it('every component says what to try first', () => {
  expect(Object.keys(hints).toSorted()).toEqual(libraryItems.map(({ slug }) => slug).toSorted());
});
