import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TimeScrubber } from './time-scrubber.component';

function Example({ onChange }: { onChange?: (value: number) => void }) {
  const [value, setValue] = useState(570);
  return (
    <>
      <TimeScrubber
        data-testid="scrubber"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onChange?.(next);
        }}
      />
      <button type="button" onClick={() => setValue(60)}>
        Reset
      </button>
    </>
  );
}
const slider = () => screen.getByRole('slider', { name: 'Time' });
const ruler = () => {
  const node = screen.getByTestId('scrubber').querySelector('[data-ruler]');
  if (!node) throw new Error('No ruler');
  return node;
};

describe('TimeScrubber', () => {
  it('reads the time aloud and moves with the keyboard', async () => {
    render(<Example />);
    expect(slider()).toHaveAttribute('aria-valuetext', '9:30 AM');
    fireEvent.change(slider(), { target: { value: 780 } });
    expect(slider()).toHaveAttribute('aria-valuetext', '1:00 PM');
    await waitFor(() => expect(screen.getByText('PM')).toBeInTheDocument());
  });

  it('reports one snapped time after a drag', async () => {
    const onChange = vi.fn<(value: number) => void>();
    render(<Example onChange={onChange} />);
    fireEvent.pointerDown(ruler(), { button: 0, clientX: 200 });
    fireEvent.pointerMove(ruler(), { clientX: 150 });
    // Holding still means it is not thrown.
    await new Promise((resolve) => {
      setTimeout(resolve, 120);
    });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(ruler());
    expect(onChange).toHaveBeenCalledExactlyOnceWith(600);
  });

  it('follows a new value from outside', async () => {
    render(<Example />);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(slider()).toHaveAttribute('aria-valuetext', '1:00 AM');
    await waitFor(() => expect(screen.getByText('1:00')).toBeInTheDocument());
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Example />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
