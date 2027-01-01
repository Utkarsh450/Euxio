import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';
import { SaveButton } from './save-button.component';
import { useSavedSlugs } from './saved.hook';
import { SAVED_STORAGE_KEY } from './saved.list';
import { useSavedStore } from './saved.store';

function Page() {
  const slugs = useSavedSlugs();
  return (
    <>
      <p>{`Saved: ${slugs.join(' ')}`}</p>
      <SaveButton slug="toast" name="Toast" />
      <SaveButton slug="dock" name="Dock" />
    </>
  );
}
const button = (name: string) => screen.getByRole('button', { name: `Save ${name}` });
const stored = (slugs: unknown) => JSON.stringify({ state: { slugs }, version: 0 });

beforeEach(() => {
  localStorage.clear();
  useSavedStore.setState({ slugs: [] });
});

describe('Saved', () => {
  it('saves, shows it and takes it back', async () => {
    render(<Page />);
    await userEvent.click(button('Toast'));
    await userEvent.click(button('Dock'));
    expect(screen.getByText('Saved: dock toast')).toBeInTheDocument();
    expect(button('Toast')).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(SAVED_STORAGE_KEY)).toContain('"dock","toast"');
    await userEvent.click(button('Toast'));
    expect(button('Toast')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Saved: dock')).toBeInTheDocument();
  });

  it('is still there on the next visit, and survives broken data', async () => {
    localStorage.setItem(SAVED_STORAGE_KEY, stored(['dock', 7]));
    const { unmount } = render(<Page />);
    expect(await screen.findByText('Saved: dock')).toBeInTheDocument();
    unmount();
    localStorage.setItem(SAVED_STORAGE_KEY, stored('broken'));
    render(<Page />);
    expect(await screen.findByText('Saved:')).toBeInTheDocument();
  });

  it('follows another tab', async () => {
    render(<Page />);
    localStorage.setItem(SAVED_STORAGE_KEY, stored(['toast']));
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: SAVED_STORAGE_KEY }));
    });
    expect(screen.getByText('Saved: toast')).toBeInTheDocument();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Page />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
