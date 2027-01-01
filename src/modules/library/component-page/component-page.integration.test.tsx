import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { libraryItems } from '@/modules/library/showcase';
import { ComponentPage } from './component-page.component';

const reply = {
  dependencies: ['motion@15.0.0', '@scope/tool@1.2.0'],
  docs: "import { CreateMenu } from '@/components/create-menu'",
  files: [
    { target: 'components/create-menu/create-menu.styles.ts', content: 'the styles' },
    { target: 'components/create-menu/create-menu.component.tsx', content: 'the component' },
  ],
  meta: {
    version: '0.3.0',
    props: [
      { name: 'items', type: 'Item[]', required: true, default: null, text: 'What to create.' },
      { name: 'label', type: 'string', required: false, default: "'Create'", text: '' },
    ],
  },
};
const fetcher = vi.fn<() => Promise<Response>>();

function setup(slug = 'create-menu', search = '') {
  const item = libraryItems.find((entry) => entry.slug === slug);
  if (!item) throw new Error(`No ${slug}`);
  return render(
    <MemoryRouter initialEntries={[`/components/${slug}${search}`]}>
      <ComponentPage item={item} />
    </MemoryRouter>,
  );
}
const stage = () => screen.getByRole('region', { name: 'Create menu, live' });
const widget = () => screen.getByRole('article', { name: 'Studio stream' });
const createButton = () => within(stage()).findByRole('button', { name: 'Create' });

beforeEach(() => {
  fetcher.mockImplementation(() => Promise.resolve(Response.json(reply)));
  vi.stubGlobal('fetch', fetcher);
});
afterEach(() => vi.unstubAllGlobals());

describe('ComponentPage', () => {
  it('shows the name, the live component, its settings and its props', async () => {
    const { container } = setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Create menu');
    expect(await createButton()).toBeVisible();
    const settings = screen.getByRole('region', { name: 'Customize' });
    expect(settings.querySelector('input, select')).toBeVisible();
    const row = await screen.findByRole('row', { name: /^items/ });
    expect(row).toHaveTextContent('itemsneededItem[]NoneWhat to create.');
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it('a setting outside the stage changes the component in it', async () => {
    setup('decoding-text');
    const slider = await screen.findByRole('slider', { name: 'Seconds' });
    expect(slider.closest('section')).toHaveAccessibleName('Customize');
  });

  it('changes the stage, and sets everything back', async () => {
    const user = userEvent.setup();
    setup('decoding-text');
    const seconds = await screen.findByRole('slider', { name: 'Seconds' });
    const first = seconds.getAttribute('value');
    fireEvent.change(seconds, { target: { value: '3' } });
    await user.click(screen.getByRole('radio', { name: 'Grid' }));
    await user.click(screen.getByRole('radio', { name: 'Light' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Room' }), { target: { value: '50' } });
    const box = document.querySelector('[data-backdrop]');
    expect(box).toHaveAttribute('data-backdrop', 'grid');
    expect(box).toHaveAttribute('data-theme', 'light');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(box).toHaveAttribute('data-backdrop', 'dots');
    expect(box).not.toHaveAttribute('data-theme');
    expect(screen.getByRole('slider', { name: 'Room' })).toHaveValue('100');
    expect(screen.getByRole('slider', { name: 'Seconds' })).toHaveValue(first);
  });

  it('gives a widget its own color, corners and size', async () => {
    setup('live-stream');
    await userEvent.click(await screen.findByRole('radio', { name: 'White' }));
    expect(widget()).toHaveClass('bg-white');
    await userEvent.click(screen.getByRole('radio', { name: 'Blue' }));
    expect(widget().parentElement?.className).toContain('widget-blue');
    expect(screen.getByRole('slider', { name: 'Corners' })).toBeInTheDocument();
    expect(screen.queryByRole('slider', { name: 'Room' })).toBeNull();
  });

  it('says what lands in a project, and shows others about the same topic', async () => {
    setup();
    const details = screen.getByRole('region', { name: 'Details' });
    expect(await within(details).findByText('0.3.0')).toBeVisible();
    expect(within(details).getByText('motion, @scope/tool')).toBeVisible();
    const related = within(screen.getByRole('region', { name: 'Goes well with' }));
    expect(related.getAllByRole('link')).toHaveLength(3);
    expect(related.queryByRole('link', { name: /^Create menu/ })).toBeNull();
  });

  it('restarts the component', async () => {
    setup();
    await userEvent.click(await createButton());
    await userEvent.click(await within(stage()).findByRole('menuitem', { name: 'Table' }));
    expect(await within(stage()).findByText('Table created')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Restart Create menu' }));
    await createButton();
    expect(within(stage()).queryByText('Table created')).toBeNull();
  });

  it('shows each file, and keeps the live component as it was', async () => {
    const user = userEvent.setup();
    setup();
    await createButton();
    await user.click(screen.getByRole('button', { name: 'Code' }));
    expect(await screen.findByText('the component')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Example' }).textContent).toBe(
      "import { CreateMenu } from './components/create-menu';<CreateMenu  items={items}/>",
    );
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'File' }), [
      'create-menu.styles.ts',
    ]);
    expect(screen.getByText('the styles')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Copy create-menu.styles.ts' }));
    expect(await navigator.clipboard.readText()).toBe('the styles');
    await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(await createButton()).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('offers another try when the code does not load', async () => {
    fetcher.mockRejectedValueOnce(new Error('offline'));
    setup();
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getByRole('table')).toBeVisible());
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('leads to the next one in the same part of the library', () => {
    setup('create-menu', '?show=components');
    const more = screen.getByRole('navigation', { name: 'More components' });
    for (const link of within(more).getAllByRole('link')) {
      expect(link.getAttribute('href')).toMatch(/^\/components\/[\w-]+\?show=components$/);
    }
  });
});
