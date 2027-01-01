import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LikeButton } from './like-button.component';
import type { LikeButtonProps } from './like-button.types';

const button = () => screen.getByRole('button', { name: /^Like/ });

function Post({ save }: { save?: LikeButtonProps['onLikedChange'] }) {
  const [state, setState] = useState({ liked: false, count: 9 });
  return (
    <LikeButton
      {...state}
      onLikedChange={async (liked, options) => {
        await save?.(liked, options);
        if (!options.signal.aborted) setState({ liked, count: liked ? 10 : 9 });
      }}
    />
  );
}

describe('LikeButton', () => {
  it('likes and takes it back, with the count in its name', async () => {
    render(<Post />);
    expect(button()).toHaveAccessibleName('Like 9');
    await userEvent.click(button());
    await waitFor(() => expect(button()).toHaveAttribute('aria-busy', 'false'));
    expect(button()).toHaveAttribute('aria-pressed', 'true');
    expect(button()).toHaveAccessibleName('Like 10');
    button().focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(button()).toHaveAccessibleName('Like 9'));
    expect(button()).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows the like before it is saved, and cancels it when you change your mind', () => {
    const signals: AbortSignal[] = [];
    const save = vi.fn<LikeButtonProps['onLikedChange']>((_, { signal }) => {
      signals.push(signal);
      return new Promise(() => {});
    });
    render(<Post save={save} />);
    fireEvent.click(button());
    expect(button()).toHaveAccessibleName('Like 10');
    expect(button()).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(button());
    expect(button()).toHaveAccessibleName('Like 9');
    expect(signals[0]?.aborted).toBe(true);
    expect(save).toHaveBeenLastCalledWith(false, expect.anything());
  });

  it('takes the like back and explains when saving fails', async () => {
    render(<Post save={() => Promise.reject(new Error('No connection'))} />);
    fireEvent.click(button());
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
    expect(button()).toHaveAccessibleName('Like 9');
  });

  it('does nothing while disabled', () => {
    const save = vi.fn<LikeButtonProps['onLikedChange']>();
    render(<LikeButton liked={false} count={1} onLikedChange={save} disabled />);
    fireEvent.click(button());
    expect(save).not.toHaveBeenCalled();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Post />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
