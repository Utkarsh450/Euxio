import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InstallGuide } from './install-guide.component';

const components = [
  { slug: 'dock', name: 'Dock' },
  { slug: 'toast', name: 'Toast' },
];

beforeEach(() => {
  window.localStorage.clear();
  const reply = {
    docs: "import { Dock } from '@/components/dock'",
    meta: { props: [{ name: 'items', type: 'readonly Item[]', required: true }] },
  };
  vi.stubGlobal(
    'fetch',
    vi
      .fn<() => Promise<Response>>()
      .mockImplementation(() => Promise.resolve(Response.json(reply))),
  );
  return () => vi.unstubAllGlobals();
});

describe('InstallGuide', () => {
  it('follows the framework and the package manager in every step', async () => {
    const user = userEvent.setup();
    const { container } = render(<InstallGuide components={components} />);
    await user.click(screen.getByRole('radio', { name: 'Laravel' }));
    expect(container).toHaveTextContent('laravel new my-app');
    expect(container).toHaveTextContent('resources/js/components');
    await user.click(screen.getByRole('radio', { name: 'Vue' }));
    expect(await screen.findByRole('region', { name: 'Example' })).toHaveTextContent('dock/vue');
    const [first] = screen.getAllByRole('radio', { name: 'bun' });
    if (first) await user.click(first);
    expect(container).toHaveTextContent('bun create vite@latest my-app --template vue-ts');
    expect(container).toHaveTextContent('bun add tailwindcss @tailwindcss/vite');
    expect(container).toHaveTextContent('bunx --bun euxio-ui add dock');
  });

  it('shows the command and the import for the chosen component', async () => {
    const { container } = render(<InstallGuide components={components} />);
    const command = `euxio-ui add dockCopies`;
    expect(container).toHaveTextContent(command);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Component' }), 'Toast');
    expect(container).toHaveTextContent('add toast');
    expect(container).not.toHaveTextContent(command);
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<InstallGuide components={components} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
