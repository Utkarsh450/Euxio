import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PinNotes } from './pin-notes.component';
import type { Pin } from './pin-notes.types';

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

const buy = vi.fn<() => void>();
const onPrompt = vi.fn<(prompt: string) => Promise<void>>();

function Design({ start = [] }: { start?: readonly Pin[] }) {
  const [pins, setPins] = useState(start);
  return (
    <PinNotes label="Card" pins={pins} onPinsChange={setPins} onPrompt={onPrompt}>
      <h3 data-pin="Title">Dunes</h3>
      <button type="button" data-pin="Buy button" onClick={buy}>
        Buy
      </button>
    </PinNotes>
  );
}
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const field = () => screen.getByRole('textbox', { name: 'What should change?' });

async function setup(start?: readonly Pin[]) {
  onPrompt.mockReset().mockResolvedValue();
  const view = render(<Design {...(start && { start })} />);
  await act(async () => {});
  return { ...view, user: userEvent.setup() };
}

it('pins a note with the keyboard and hands over the prompt', async () => {
  const { user } = await setup();
  await user.click(button('Add pin'));
  await user.click(button('Pin Title'));
  expect(field()).toHaveFocus();
  await user.keyboard('Make it larger{Enter}');
  expect(button('Note 1, Title')).toHaveFocus();
  expect(screen.getByText('1 note')).toBeInTheDocument();
  await user.click(button('Copy prompt'));
  expect(onPrompt).toHaveBeenCalledWith(expect.stringContaining('- Change: Make it larger'));
  expect(button('Copied')).toBeInTheDocument();
});

it('keeps the design quiet while a part is chosen, and Escape stops', async () => {
  const { user } = await setup();
  await user.click(button('Add pin'));
  expect(screen.getByText('Buy').closest('[inert]')).not.toBeNull();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('button', { name: 'Pin Title' })).toBeNull();
  expect(button('Add pin')).toHaveFocus();
  await user.click(button('Buy'));
  expect(buy).toHaveBeenCalledOnce();
});

it('goes back on Escape, keeps the words on a press outside, and deletes', async () => {
  const { user } = await setup([{ target: 'Title', note: 'Larger' }]);
  await user.click(button('Note 1, Title'));
  await user.keyboard(' please{Escape}');
  await user.click(button('Note 1, Title'));
  expect(field()).toHaveValue('Larger');
  await user.keyboard(' please');
  await user.click(document.body);
  await user.click(button('Note 1, Title'));
  expect(field()).toHaveValue('Larger please');
  await user.click(button('Delete the note for Title'));
  expect(screen.getByText('No notes yet')).toBeInTheDocument();
  expect(button('Add pin')).toHaveFocus();
});

it('adds nothing without words, and sends nothing without notes', async () => {
  const { user } = await setup();
  await user.click(button('Add pin'));
  await user.click(button('Pin Title'));
  await user.keyboard('{Enter}');
  expect(screen.getByText('No notes yet')).toBeInTheDocument();
  await user.click(button('Copy prompt'));
  expect(onPrompt).not.toHaveBeenCalled();
});

it('says when the prompt did not arrive, and has no accessibility problems', async () => {
  const { user, container } = await setup([{ target: 'Title', note: 'Larger' }]);
  onPrompt.mockRejectedValue(new Error('no'));
  await user.click(button('Copy prompt'));
  expect(screen.getByText('That didn’t work')).toBeInTheDocument();
  expect(button('Try again')).toBeInTheDocument();
  await user.click(button('Note 1, Title'));
  expect((await axe.run(container)).violations).toEqual([]);
});
