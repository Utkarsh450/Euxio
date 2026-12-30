import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SaveButton } from '@/modules/saved';
import { showcaseItems, topics } from '@/modules/showcase';
import { LibraryShell } from './library-shell.component';

function Address() {
  const { pathname, search } = useLocation();
  return <p data-testid="address">{`${pathname}${search}`}</p>;
}
function setup(address = '/components') {
  return render(
    <MemoryRouter initialEntries={[address]}>
      <LibraryShell>
        <Address />
        <SaveButton slug="toast" name="Toast" />
      </LibraryShell>
    </MemoryRouter>,
  );
}
const nav = () => screen.getByRole('navigation', { name: 'Library' });
const link = (name: RegExp | string) => within(nav()).getByRole('link', { name });
const current = () =>
  within(nav())
    .getAllByRole('link')
    .filter((entry) => entry.getAttribute('aria-current') === 'page')
    .map((entry) => entry.textContent);

beforeEach(() => localStorage.clear());

describe('LibraryNav', () => {
  it('leads to every page and marks one entry at a time', async () => {
    setup('/introduction/');
    expect(current()).toEqual(['Introduction']);
    await userEvent.click(link('Installation'));
    expect(screen.getByTestId('address')).toHaveTextContent('/installation');
    expect(current()).toEqual(['Installation']);
    await userEvent.click(link(/^Dock/));
    expect(screen.getByTestId('address')).toHaveTextContent('/components/dock');
    expect(current()).toEqual([expect.stringMatching(/^Dock/)]);
  });

  it('lists every component by name under its category', () => {
    setup();
    for (const { value, label } of topics) {
      const names = within(nav()).getByRole('list', { name: label });
      expect(within(names).getAllByRole('link')).toHaveLength(
        showcaseItems.filter(({ topic }) => topic === value).length,
      );
    }
    // The plain address opens the first one.
    const first = within(nav()).getByRole('list', { name: topics[0]?.label });
    expect(current()).toEqual([within(first).getAllByRole('link')[0]?.textContent]);
  });

  it('shows one part of the library, and stays in it', async () => {
    setup('/components/dock');
    await userEvent.click(link('Blocks'));
    expect(within(nav()).queryByRole('link', { name: /^Dock/ })).toBeNull();
    await userEvent.click(link(/^Huddle/));
    expect(screen.getByTestId('address')).toHaveTextContent('/components/huddle?show=blocks');
    expect(link('Blocks')).toHaveAttribute('aria-current', 'true');
    await userEvent.click(link('All'));
    expect(screen.getByTestId('address')).toHaveTextContent('/components/huddle');
    expect(link(/^Dock/)).toBeVisible();
  });

  it('says how many a category has', () => {
    setup();
    const names = within(nav()).getByRole('list', { name: 'Text effects' });
    const count = within(names).getAllByRole('link').length;
    expect(names.parentElement?.textContent).toMatch(new RegExp(`^Text effects${count}\\D`));
  });

  it('shows a picture of the one a mouse points at', async () => {
    const { container } = setup();
    const peek = () => container.querySelector('[data-peek]');
    fireEvent.pointerEnter(link(/^Dock/), { pointerType: 'touch' });
    expect(peek()).toBeNull();
    fireEvent.pointerEnter(link(/^Dock/), { pointerType: 'mouse' });
    await vi.waitFor(() => expect(peek()).toHaveTextContent('DockKinetic & 3D'));
    expect(peek()?.querySelector('img')).toHaveAttribute('src', expect.stringContaining('dock'));
  });

  it('counts what you saved', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Save Toast' }));
    expect(link(/^Saved/)).toHaveTextContent('Saved1');
    await userEvent.click(screen.getByRole('button', { name: 'Save Toast' }));
    expect(link(/^Saved/)).toHaveTextContent('Saved');
  });

  it('offers the login', () => {
    setup();
    expect(link('Login')).toHaveAttribute('href', expect.stringContaining('/auth/google'));
  });

  it('opens on a phone and closes once you choose', async () => {
    setup();
    const toggle = screen.getByRole('button', { name: 'Browse the library' });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(link(/^Toast stack/));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup('/components/tilt-card');
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
