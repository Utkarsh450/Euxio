import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LiquidTabs } from './liquid-tabs.component';

const tabs = ['Home', 'Chat', 'Camera'].map((label) => ({ id: label, label, icon: <i /> }));
const tab = (name: string) => screen.getByRole('radio', { name });

function Bar({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState('Home');
  return (
    <LiquidTabs
      label="Section"
      tabs={tabs}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

function bead(container: HTMLElement) {
  const found = container.querySelector('[data-bead]');
  if (!found) throw new Error('No bead');
  return found;
}

describe('LiquidTabs', () => {
  it('chooses with a click', async () => {
    render(<Bar />);
    expect(tab('Home')).toBeChecked();
    await userEvent.click(tab('Camera'));
    expect(tab('Camera')).toBeChecked();
  });

  it('is one tab stop, and the arrow keys move the choice', async () => {
    render(<Bar />);
    await userEvent.tab();
    expect(tab('Home')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(tab('Chat')).toBeChecked();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(tab('Camera')).toBeChecked();
  });

  it('chooses once, where the bead is dropped', () => {
    const onChange = vi.fn<(value: string) => void>();
    const { container } = render(<Bar onChange={onChange} />);
    fireEvent.pointerDown(bead(container), { button: 0, clientX: 100 });
    fireEvent.pointerMove(bead(container), { clientX: 165 });
    fireEvent.pointerMove(bead(container), { clientX: 215 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(bead(container));
    expect(onChange.mock.calls).toEqual([['Camera']]);
  });

  it('keeps the choice when the drag is cancelled', () => {
    const onChange = vi.fn<(value: string) => void>();
    const { container } = render(<Bar onChange={onChange} />);
    fireEvent.pointerDown(bead(container), { button: 0, clientX: 100 });
    fireEvent.pointerMove(bead(container), { clientX: 215 });
    fireEvent.pointerCancel(bead(container));
    expect(onChange).not.toHaveBeenCalled();
    expect(tab('Home')).toBeChecked();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Bar />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
