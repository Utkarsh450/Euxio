import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { TagPicker } from './tag-picker.component';

function App({ canCreate = true }: { canCreate?: boolean }) {
  const [options, setOptions] = useState(
    ['Design', 'Ideas', 'Launch'].map((label) => ({ id: label, label, color: 'red' })),
  );
  const [value, setValue] = useState<readonly string[]>(['Design']);
  return (
    <>
      <TagPicker
        options={options}
        value={value}
        onValueChange={setValue}
        {...(canCreate && {
          onCreate: (label: string) => {
            setOptions([...options, { id: label, label, color: 'blue' }]);
            setValue([...value, label]);
          },
        })}
      />
      <p data-testid="value">{value.join(', ')}</p>
    </>
  );
}
const field = () => screen.getByRole('combobox', { name: 'Tags' });
const value = () => screen.getByTestId('value');

describe('TagPicker', () => {
  it('adds with Enter and takes back with Backspace', async () => {
    render(<App />);
    await userEvent.type(field(), 'id{Enter}');
    expect(value()).toHaveTextContent('Design, Ideas');
    expect(field()).toHaveValue('');
    await userEvent.keyboard('{Backspace}{Backspace}');
    expect(value()).toBeEmptyDOMElement();
  });

  it('makes a new tag from the text', async () => {
    render(<App />);
    await userEvent.type(field(), 'Fun');
    await userEvent.click(screen.getByRole('option', { name: 'Create “Fun”' }));
    expect(value()).toHaveTextContent('Design, Fun');
    expect(screen.getByRole('button', { name: 'Remove Fun' })).toBeInTheDocument();
  });

  it('says when nothing fits, and closes with Escape', async () => {
    render(<App canCreate={false} />);
    await userEvent.type(field(), 'zzz{Enter}');
    expect(screen.getByText('No tag fits “zzz”.')).toBeInTheDocument();
    expect(value()).toHaveTextContent('Design');
    await userEvent.keyboard('{Escape}');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  });

  it('removes with a click and keeps the focus in the field', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Design' }));
    expect(value()).toBeEmptyDOMElement();
    expect(field()).toHaveFocus();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<App />);
    await userEvent.click(field());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
