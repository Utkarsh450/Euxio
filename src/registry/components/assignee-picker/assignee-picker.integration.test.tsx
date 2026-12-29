import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { AssigneePicker } from './assignee-picker.component';

const people = [
  { id: 'mina', name: 'Mina Okafor', detail: 'Design' },
  { id: 'theo', name: 'Theo Lind' },
  { id: 'aiko', name: 'Aiko Mori' },
];

function Example({ first = ['mina'] }: { first?: string[] }) {
  const [value, setValue] = useState<readonly string[]>(first);
  return <AssigneePicker people={people} value={value} onValueChange={setValue} maxShown={2} />;
}
const trigger = () => screen.getByRole('button', { name: /^Assignees/ });

describe('AssigneePicker', () => {
  it('adds and removes people, and names them on the button', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('checkbox', { name: /Aiko/ }));
    expect(trigger()).toHaveAccessibleName('Assignees: Mina Okafor, Aiko Mori');
    await userEvent.click(screen.getByRole('checkbox', { name: /Theo/ }));
    expect(trigger()).toHaveTextContent('+1');
    for (const name of [/Mina/, /Aiko/, /Theo/]) {
      // oxlint-disable-next-line no-await-in-loop -- one click after another, like a person
      await userEvent.click(screen.getByRole('checkbox', { name }));
    }
    expect(trigger()).toHaveAccessibleName('Assignees: nobody');
    expect(trigger()).toHaveTextContent('Assign');
  });

  it('works with only the keyboard, then returns the focus', async () => {
    render(<Example />);
    trigger().focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('checkbox', { name: /Mina/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('checkbox', { name: /Aiko/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown} ');
    expect(screen.getByRole('checkbox', { name: /Theo/ })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    expect(trigger()).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('group')).not.toBeInTheDocument());
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Example />);
    await userEvent.click(trigger());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
