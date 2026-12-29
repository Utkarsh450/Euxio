import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { Checklist } from './checklist.component';
import { useChecklist } from './checklist.hook';

function Example() {
  const list = useChecklist([
    { id: 'a', text: 'Book', done: false },
    { id: 'b', text: 'Send', done: false },
  ]);
  return <Checklist label="Today" {...list} />;
}
const box = (name: string) => screen.getByRole('checkbox', { name });

describe('Checklist', () => {
  it('ticks items and reports progress', async () => {
    render(<Example />);
    await userEvent.click(box('Book'));
    expect(screen.getByText('1 of 2 done')).toBeVisible();
    box('Send').focus();
    await userEvent.keyboard(' ');
    expect(screen.getByText('All done')).toBeVisible();
    await userEvent.click(box('Book'));
    expect(box('Book')).not.toBeChecked();
  });

  it('adds several items in a row and ignores empty ones', async () => {
    render(<Example />);
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Add an item' }),
      'Call{Enter}  {Enter}Pack{Enter}',
    );
    expect(screen.getAllByRole('checkbox')).toHaveLength(4);
    expect(box('Pack')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('keeps the focus in the list after removing', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Book' }));
    expect(box('Send')).toHaveFocus();
    await waitFor(() => expect(screen.queryByText('Book')).not.toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: 'Remove Send' }));
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('can be read-only for adding and removing', () => {
    render(<Checklist label="Today" items={[]} onToggle={() => {}} />);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByText('Nothing yet')).toBeVisible();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Example />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
