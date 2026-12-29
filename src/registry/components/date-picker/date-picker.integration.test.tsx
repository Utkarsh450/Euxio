import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from './date-picker.component';
import type { DatePickerProps } from './date-picker.types';

function setup(props: Partial<DatePickerProps> = {}) {
  const onValueChange = vi.fn<DatePickerProps['onValueChange']>();
  function Example() {
    const [value, setValue] = useState<string | null>('2026-12-26');
    return (
      <DatePicker
        {...props}
        value={value}
        onValueChange={(day) => {
          onValueChange(day);
          setValue(day);
        }}
      />
    );
  }
  return { onValueChange, ...render(<Example />) };
}
const trigger = () => screen.getByRole('button', { name: /^Date:/ });
const day = (name: string) => screen.getByRole('button', { name });
const oneMonth = () => waitFor(() => expect(screen.getAllByRole('grid')).toHaveLength(1));

describe('DatePicker', () => {
  it('opens on the chosen day, picks another and gives the focus back', async () => {
    const { onValueChange } = setup();
    await userEvent.click(trigger());
    expect(day('Saturday, December 26, 2026')).toHaveFocus();
    await userEvent.click(day('Thursday, December 31, 2026'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-12-31');
    expect(trigger()).toHaveAccessibleName('Date: Thu, Dec 31, 2026');
    expect(trigger()).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('walks into the next month with the keyboard', async () => {
    const { onValueChange } = setup();
    trigger().focus();
    await userEvent.keyboard('{Enter}{ArrowDown}');
    await oneMonth();
    expect(day('Saturday, January 2, 2027')).toHaveFocus();
    await userEvent.keyboard('{PageDown}');
    await oneMonth();
    expect(day('Tuesday, February 2, 2027')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-02-02');
  });

  it('keeps the focus on the month buttons while they are used', async () => {
    setup();
    await userEvent.click(trigger());
    await userEvent.click(day('Next month'));
    await userEvent.click(day('Next month'));
    await oneMonth();
    expect(screen.getByRole('grid')).toHaveAccessibleName('February 2027');
    expect(day('Next month')).toHaveFocus();
  });

  it('refuses days that are unavailable or out of range', async () => {
    const { onValueChange } = setup({
      min: '2026-12-10',
      max: '2026-12-30',
      isUnavailable: (date) => date === '2026-12-28',
    });
    await userEvent.click(trigger());
    expect(day('Previous month')).toBeDisabled();
    expect(day('Next month')).toBeDisabled();
    await userEvent.click(day('Monday, December 28, 2026'));
    await userEvent.click(day('Thursday, December 31, 2026'));
    expect(onValueChange).not.toHaveBeenCalled();
    day('Saturday, December 26, 2026').focus();
    await userEvent.keyboard('{PageDown}');
    expect(day('Wednesday, December 30, 2026')).toHaveFocus();
  });

  it('clears, and closes with Escape without changing anything', async () => {
    const { onValueChange } = setup();
    await userEvent.click(trigger());
    await userEvent.keyboard('{Escape}');
    expect(trigger()).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await userEvent.click(trigger());
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Clear' }),
    );
    expect(trigger()).toHaveAccessibleName('Date: Pick a date');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    await userEvent.click(trigger());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
