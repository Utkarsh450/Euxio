import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TypeLens } from './type-lens.component';

/** jsdom has no layout, so this one reports a first size, as a browser does. */
class Sizes {
  readonly #tell: () => void;
  constructor(tell: () => void) {
    this.#tell = tell;
  }
  observe() {
    queueMicrotask(() => act(() => this.#tell()));
  }
  disconnect() {}
}
beforeEach(() => void vi.stubGlobal('ResizeObserver', Sizes));
afterEach(() => void vi.unstubAllGlobals());

const design = (size = 32) => (
  <TypeLens label="Article">
    <h3 data-type="Headline" style={{ fontFamily: 'Georgia', fontSize: size, fontWeight: 700 }}>
      By the sea
    </h3>
    <p data-type="Text" style={{ fontSize: 14 }}>
      Pack light.
    </p>
  </TypeLens>
);
const part = (name: string) => screen.getByRole('button', { name: `Read the type of ${name}` });

it('reads a text when it is pointed at, focused or tapped', async () => {
  render(design());
  await act(async () => {});
  const user = userEvent.setup();
  expect(screen.getByText('Point at a text to read its type.')).toBeInTheDocument();
  await user.hover(part('Headline'));
  expect(await screen.findByText('Georgia')).toBeInTheDocument();
  expect(screen.getByText('32 px')).toBeInTheDocument();
  expect(screen.getByText('700')).toBeInTheDocument();
  act(() => part('Text').focus());
  expect(await screen.findByText('14 px')).toBeInTheDocument();
  expect(part('Text')).toHaveAttribute('aria-pressed', 'true');
});

it('follows when the design changes', async () => {
  const { rerender } = render(design());
  await act(async () => {});
  await userEvent.click(part('Headline'));
  await screen.findByText('32 px');
  rerender(design(40));
  expect(await screen.findByText('40 px')).toBeInTheDocument();
});

it('copies the text as CSS, and has no accessibility problems', async () => {
  const { container } = render(design());
  await act(async () => {});
  const user = userEvent.setup();
  await user.click(part('Headline'));
  await user.click(await screen.findByRole('button', { name: 'Copy CSS' }));
  expect(await navigator.clipboard.readText()).toContain('font: 700 32px');
  expect((await axe.run(container)).violations).toEqual([]);
});
