import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { ColorLoupe } from './color-loupe.component';
import { readPixels } from './color-loupe.pixels';

vi.mock('./color-loupe.pixels', () => ({
  readPixels: vi.fn<() => Promise<unknown>>(),
  paintLoupe: vi.fn<() => void>(),
}));
beforeEach(() => {
  vi.mocked(readPixels).mockResolvedValue({
    width: 2,
    height: 1,
    data: [255, 0, 0, 255, 0, 0, 255, 255],
  });
});

function Picker({ start = [] }: { start?: readonly string[] }) {
  const [colors, setColors] = useState(start);
  return (
    <ColorLoupe src="/a.webp" alt="A lake" colors={colors} onColorsChange={setColors} max={2} />
  );
}
/** jsdom has no layout, so the picture gets a size of 200 by 100. */
async function setup(start?: readonly string[]) {
  const view = render(<Picker {...(start && { start })} />);
  await act(async () => {});
  const picture = screen.getByRole('button', { name: 'Pick a color from: A lake' });
  picture.getBoundingClientRect = () => new DOMRect(0, 0, 200, 100);
  Object.defineProperties(picture, { offsetWidth: { value: 200 }, offsetHeight: { value: 100 } });
  return { ...view, picture, user: userEvent.setup() };
}
const code = () => screen.getByRole('status');

it('keeps the color under the pointer', async () => {
  const { picture } = await setup();
  expect(screen.getByText('Click the picture to keep a color.')).toBeInTheDocument();
  fireEvent.pointerDown(picture, { button: 0, pointerType: 'mouse', clientX: 150, clientY: 50 });
  fireEvent.pointerUp(picture, { pointerType: 'mouse' });
  expect(code()).toHaveTextContent('#0000FF');
  fireEvent.pointerDown(picture, { button: 0, pointerType: 'touch', clientX: 150, clientY: 50 });
  fireEvent.pointerMove(picture, { pointerType: 'touch', clientX: -40, clientY: 50 });
  fireEvent.pointerUp(picture, { pointerType: 'touch' });
  expect(code()).toHaveTextContent('#FF0000');
});

it('works with the keyboard alone', async () => {
  const { picture, user } = await setup();
  act(() => picture.focus());
  await user.keyboard('{ArrowLeft}{ArrowLeft}{Enter}');
  expect(code()).toHaveTextContent('#FF0000');
  await user.keyboard('{ArrowRight} ');
  expect(code()).toHaveTextContent('#0000FF');
});

it('shows a kept color again, in any format, and copies it', async () => {
  const { user } = await setup(['#2563EB', '#FFFFFF']);
  await user.click(screen.getByRole('button', { name: '#FFFFFF' }));
  await user.click(screen.getByRole('radio', { name: 'OKLCH' }));
  expect(code()).toHaveTextContent('oklch(100% 0 0)');
  await user.click(screen.getByRole('button', { name: 'Copy' }));
  expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  expect(await navigator.clipboard.readText()).toBe('oklch(100% 0 0)');
});

it('says when a picture cannot be read', async () => {
  vi.mocked(readPixels).mockRejectedValue(new Error('no'));
  const { picture } = await setup();
  expect(screen.getByRole('alert')).toHaveTextContent('can’t be read');
  expect(picture).toHaveAttribute('aria-disabled', 'true');
});

it('has no accessibility problems', async () => {
  const { container } = await setup(['#2563EB']);
  expect((await axe.run(container)).violations).toEqual([]);
});
