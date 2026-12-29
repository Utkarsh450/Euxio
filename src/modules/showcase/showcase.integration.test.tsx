import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { featuredIn } from './showcase.featured';
import { kindPath, ofKind } from './showcase.library';
import { Showcase } from './showcase.component';

/** Waits until every demo has been downloaded. */
async function setup(address = '/') {
  const view = render(
    <MemoryRouter initialEntries={[address]}>
      <Showcase inspirational={<h3>Designs</h3>} />
    </MemoryRouter>,
  );
  await waitFor(() => expect(view.container.querySelector('[data-loading]')).toBeNull(), {
    timeout: 8000,
  });
  return view;
}

const cards = () => screen.getAllByRole('heading', { level: 3 }).map((title) => title.textContent);

vi.setConfig({ testTimeout: 15_000 });

describe('Showcase', () => {
  it('opens the settings and plays the card stack by itself', async () => {
    await setup('/?show=blocks');
    await userEvent.click(screen.getByRole('button', { name: 'Card stack settings' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tilt' }));
    expect(screen.getByRole('checkbox', { name: 'Tilt' })).not.toBeChecked();

    await userEvent.click(screen.getByRole('heading', { name: 'Card stack' }));
    expect(screen.queryByRole('checkbox', { name: 'Tilt' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Play Card stack demo' }));
    expect(
      await screen.findByRole(
        'button',
        { name: 'Bloom, 2 of 4', current: true },
        { timeout: 3000 },
      ),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Stop Card stack demo' }));
  });

  it('plays the voice note without asking for a microphone', async () => {
    URL.createObjectURL = () => 'blob:tune';
    URL.revokeObjectURL = () => {};
    await setup('/?show=blocks');
    await userEvent.click(screen.getByRole('button', { name: 'Play Voice note demo' }));
    expect(
      await screen.findByRole('button', { name: 'Play recording' }, { timeout: 4500 }),
    ).toBeVisible();
  }, 10_000);

  it('switches between the three types and keeps the rest of the address', async () => {
    await setup('/?type=forms');
    expect(cards()).toHaveLength(featuredIn('components').length);
    await userEvent.click(screen.getByRole('link', { name: 'Blocks' }));
    expect(cards()).toHaveLength(featuredIn('blocks').length);
    expect(cards()).toContain('Huddle');
    expect(screen.getByRole('link', { current: true })).toHaveTextContent('Blocks');
    await userEvent.click(screen.getByRole('link', { name: /^Inspirational/ }));
    expect(cards()).toEqual(['Designs']);
    expect(screen.queryByRole('link', { name: /^Browse all/ })).toBeNull();
    const components = screen.getByRole('link', { name: 'Components' });
    expect(components).toHaveAttribute('href', '/?type=forms');
    await userEvent.click(components);
    expect(cards()).toHaveLength(featuredIn('components').length);
  });

  it.each(['components', 'blocks'] as const)('leads to all %s', async (kind) => {
    await setup(`/?show=${kind}`);
    const more = screen.getByRole('link', { name: `Browse all ${ofKind(kind).length} ${kind}` });
    expect(more).toHaveAttribute('href', kindPath(kind));
  });

  it('opens the tab that holds a linked component', async () => {
    await setup('/#huddle');
    expect(cards()).toContain('Huddle');
  });

  it.each(['/', '/?show=blocks', '/?show=inspirational'])(
    'has no automatic accessibility violations at %s',
    async (address) => {
      const { container } = await setup(address);
      let violations: unknown[] = [];
      await act(async () => {
        ({ violations } = await axe.run(container));
      });
      expect(violations).toEqual([]);
    },
  );
});
