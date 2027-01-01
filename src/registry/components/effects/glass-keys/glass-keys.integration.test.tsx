import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { GlassKeys } from './glass-keys.component';

const keys = [
  { letter: 'A', name: 'About', detail: 'Who we are' },
  { letter: 'B', name: 'Blog', href: '#blog' },
];
const show = () => {
  const onPress = vi.fn<(name: string) => void>();
  const view = render(<GlassKeys keys={keys} bar={{ name: 'Space' }} onPress={onPress} />);
  return { onPress, ...view };
};

it('has real buttons and links with a name', async () => {
  const { container, onPress } = show();
  expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '#blog');
  await userEvent.click(screen.getByRole('button', { name: 'About, Who we are' }));
  expect(onPress).toHaveBeenLastCalledWith('About');
  screen.getByRole('button', { name: 'Space' }).focus();
  await userEvent.keyboard('{Enter}');
  expect(onPress).toHaveBeenLastCalledWith('Space');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('is pressed by its letter, but not while someone writes or uses a shortcut', () => {
  const { onPress } = show();
  render(
    <>
      <input aria-label="Note" />
      <input type="range" aria-label="Size" />
    </>,
  );
  // A slider takes no letters.
  screen.getByRole('slider').focus();
  fireEvent.keyDown(window, { key: 'a' });
  expect(onPress).toHaveBeenCalledExactlyOnceWith('About');
  fireEvent.keyDown(window, { key: 'a', metaKey: true });
  fireEvent.keyDown(window, { key: 'a', repeat: true });
  fireEvent.keyDown(window, { key: 'z' });
  // The space bar scrolls the page, as long as the pointer is somewhere else.
  expect(fireEvent.keyDown(window, { key: ' ' })).toBe(true);
  screen.getByRole('textbox').focus();
  fireEvent.keyDown(window, { key: 'b' });
  expect(onPress).toHaveBeenCalledOnce();
});
