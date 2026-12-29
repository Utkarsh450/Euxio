import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { CardStack } from './card-stack.component';

const items = ['Peak', 'Bloom', 'Dunes'].map((label) => ({ id: label, label, content: label }));
const front = () => screen.getByRole('button', { current: true });

const pass = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('CardStack', () => {
  it('moves on when the front card is clicked, and wraps around', async () => {
    const onIndexChange = vi.fn<(index: number) => void>();
    render(<CardStack items={items} defaultIndex={2} onIndexChange={onIndexChange} />);
    await userEvent.click(front());
    expect(front()).toHaveAccessibleName('Peak, 1 of 3');
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(0);
  });

  it('brings a card from the back to the front', async () => {
    render(<CardStack items={items} />);
    await userEvent.click(screen.getByRole('button', { name: /dunes/i }));
    expect(front()).toHaveAccessibleName('Dunes, 3 of 3');
  });

  it('is one tab stop, and focus follows the arrow keys', async () => {
    render(<CardStack items={items} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(front()).toHaveAccessibleName('Dunes, 3 of 3');
    expect(front()).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('plays by itself, and waits while someone points at it', () => {
    vi.useFakeTimers();
    render(<CardStack items={items} autoPlay={2} />);
    pass(2000);
    expect(front()).toHaveAccessibleName('Bloom, 2 of 3');

    const stack = screen.getByRole('group');
    fireEvent.pointerEnter(stack, { pointerType: 'mouse' });
    pass(6000);
    expect(front()).toHaveAccessibleName('Bloom, 2 of 3');
    fireEvent.pointerLeave(stack);
    pass(2000);
    expect(front()).toHaveAccessibleName('Dunes, 3 of 3');
    vi.useRealTimers();
  });

  it('leaves the front card alone when it is controlled', async () => {
    const onIndexChange = vi.fn<(index: number) => void>();
    render(<CardStack items={items} index={0} onIndexChange={onIndexChange} />);
    await userEvent.click(front());
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(front()).toHaveAccessibleName('Peak, 1 of 3');
  });

  it('does not take focus when its index changes from outside', () => {
    const { rerender } = render(<CardStack items={items} index={0} />);
    rerender(<CardStack items={items} index={1} />);
    expect(front()).toHaveAccessibleName('Bloom, 2 of 3');
    expect(document.body).toHaveFocus();
  });

  it('copes with no cards, and passes on className and other attributes', () => {
    render(<CardStack items={[]} aria-label="Photos" className="w-40" id="photos" />);
    const stack = screen.getByRole('group', { name: 'Photos' });
    expect(stack).toHaveClass('w-40');
    expect(stack).toHaveAttribute('id', 'photos');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<CardStack items={items} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
