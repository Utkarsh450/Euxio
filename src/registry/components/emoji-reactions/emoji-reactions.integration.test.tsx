import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { EmojiReactions } from './emoji-reactions.component';
import { toggleReaction } from './emoji-reactions.toggle';
import type { EmojiReaction } from './emoji-reactions.types';

const choices = [
  { emoji: '🔥', label: 'Fire' },
  { emoji: '👀', label: 'Looking' },
];

function Example() {
  const [reactions, setReactions] = useState<readonly EmojiReaction[]>([
    { emoji: '🔥', label: 'Fire', count: 2, mine: false },
  ]);
  return (
    <EmojiReactions
      reactions={reactions}
      choices={choices}
      onToggle={(choice) => setReactions((now) => toggleReaction(now, choice))}
    />
  );
}

describe('EmojiReactions', () => {
  it('joins and leaves a reaction', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'Fire, 2' }));
    expect(screen.getByRole('button', { name: 'Fire, 3' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Fire, 3' }));
    expect(screen.getByRole('button', { name: 'Fire, 2' })).toBeVisible();
  });

  it('adds one from the picker by keyboard, then returns the focus', async () => {
    render(<Example />);
    const add = screen.getByRole('button', { name: 'Add a reaction' });
    add.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Fire' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Looking, 1' })).toBeInTheDocument();
    expect(add).toHaveFocus();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Looking' })).not.toBeInTheDocument(),
    );
  });

  it('closes the picker with Escape', async () => {
    render(<Example />);
    const add = screen.getByRole('button', { name: 'Add a reaction' });
    await userEvent.click(add);
    await userEvent.keyboard('{Escape}');
    expect(add).toHaveAttribute('aria-expanded', 'false');
    expect(add).toHaveFocus();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'Add a reaction' }));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
