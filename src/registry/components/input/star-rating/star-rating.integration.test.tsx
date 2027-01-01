import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { StarRating } from './star-rating.component';

const star = (count: number) => screen.getByRole('radio', { name: new RegExp(`^${count} star`) });

function Review({ onChange }: { onChange?: (value: number) => void }) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <StarRating
      label="Your stay"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

/** jsdom has no layout, so the bar gets a size of 500 pixels. */
function giveSize() {
  const bar = star(1).parentElement;
  if (bar) bar.getBoundingClientRect = () => new DOMRect(0, 0, 500, 60);
}

describe('StarRating', () => {
  it('chooses with a click and with the arrow keys', async () => {
    render(<Review />);
    expect(screen.getByText('Slide or tap to rate')).toBeInTheDocument();
    await userEvent.click(star(2));
    expect(star(2)).toBeChecked();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(star(4)).toBeChecked();
    expect(screen.getByText('Really good')).toBeInTheDocument();
  });

  it('chooses where a drag ends, once, and ignores the click that follows', () => {
    const onChange = vi.fn<(value: number) => void>();
    render(<Review onChange={onChange} />);
    giveSize();
    fireEvent.pointerDown(star(1), { button: 0, clientX: 50 });
    fireEvent.pointerMove(star(1), { clientX: 250 });
    fireEvent.pointerMove(star(1), { clientX: 450 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(star(1), { clientX: 450 });
    fireEvent.click(star(1));
    expect(onChange.mock.calls).toEqual([[5]]);
    expect(star(5)).toBeChecked();
  });

  it('shows the word under the mouse without choosing it', async () => {
    const onChange = vi.fn<(value: number) => void>();
    render(<Review onChange={onChange} />);
    giveSize();
    fireEvent.pointerMove(star(3), { pointerType: 'mouse', clientX: 250 });
    expect(await screen.findByText('It is okay')).toBeInTheDocument();
    fireEvent.pointerLeave(star(3));
    expect(await screen.findByText('Slide or tap to rate')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('can be disabled', () => {
    render(<StarRating label="Your stay" value={3} onValueChange={() => {}} disabled />);
    expect(star(3)).toBeDisabled();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Review />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
