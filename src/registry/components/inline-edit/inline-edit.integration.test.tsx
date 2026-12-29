import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { InlineEdit } from './inline-edit.component';

function Example({ save = () => {} }: { save?: (value: string) => void | Promise<void> }) {
  const [value, setValue] = useState('Acme');
  return (
    <InlineEdit
      label="Name"
      value={value}
      validate={(text) => (text ? undefined : 'Enter a name')}
      onSave={async (text) => {
        await save(text);
        setValue(text);
      }}
    />
  );
}
const edit = () => userEvent.click(screen.getByRole('button', { name: /^Edit Name/ }));
const field = () => screen.getByRole('textbox', { name: 'Name' });

describe('InlineEdit', () => {
  it('saves with Enter and returns the focus', async () => {
    render(<Example />);
    await edit();
    expect(field()).toHaveFocus();
    await userEvent.keyboard('Orbit{Enter}');
    expect(await screen.findByRole('button', { name: 'Edit Name: Orbit' })).toHaveFocus();
  });

  it('cancels with Escape without saving', async () => {
    const save = vi.fn<() => void>();
    render(<Example save={save} />);
    await edit();
    await userEvent.keyboard('Orbit{Escape}');
    expect(screen.getByRole('button', { name: 'Edit Name: Acme' })).toHaveFocus();
    expect(save).not.toHaveBeenCalled();
  });

  it('explains empty text instead of saving it', async () => {
    const save = vi.fn<() => void>();
    render(<Example save={save} />);
    await edit();
    await userEvent.clear(field());
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Enter a name')).toBeVisible();
    expect(field()).toBeInvalid();
    expect(save).not.toHaveBeenCalled();
  });

  it('keeps the text when saving fails, so it can be tried again', async () => {
    const save = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce();
    render(<Example save={save} />);
    await edit();
    await userEvent.keyboard('Orbit{Enter}');
    expect(await screen.findByText('Offline')).toBeVisible();
    expect(field()).toHaveValue('Orbit');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Edit Name: Orbit' })).toBeVisible();
  });

  it('has no automatic accessibility violations in either view', async () => {
    const { container } = render(<Example />);
    expect((await axe.run(container)).violations).toEqual([]);
    await edit();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
