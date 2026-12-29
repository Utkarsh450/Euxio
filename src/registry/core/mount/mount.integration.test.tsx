import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mount } from './mount';

interface CardProps extends ComponentPropsWithoutRef<'section'> {
  icon?: ReactNode;
  items?: readonly { id: string; mark: ReactNode }[];
  cell?: (id: string) => ReactNode;
  count?: number;
}
function Card({ icon, items = [], cell, count = 1, children, ...props }: CardProps) {
  return (
    <section aria-label="Card" {...props}>
      {icon}
      {items.map(({ id, mark }) => (
        <p key={id}>
          {mark}
          {cell?.(id)}
        </p>
      ))}
      <output>{count}</output>
      {children}
    </section>
  );
}
function Field({
  value,
  onValueChange,
}: {
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <input
      aria-label="Name"
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
    />
  );
}

let host: HTMLElement;
beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'));
});
afterEach(() => host.remove());

/** Runs a change and waits until React has drawn it. */
function drawn<Result>(run: () => Result): Result {
  const results: Result[] = [];
  act(() => {
    results.push(run());
  });
  const [result] = results;
  // oxlint-disable-next-line typescript/no-non-null-assertion -- `act` has just run it
  return result!;
}

const element = (html: string) => {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  const [first] = holder.children;
  if (!first) throw new Error('No element');
  return first;
};

it('keeps the very elements that were on the page, and gives them back', () => {
  host.innerHTML = '<button>Buy</button>';
  const button = screen.getByRole('button', { name: 'Buy' });
  const press = vi.fn<() => void>();
  button.addEventListener('click', press);
  const card = drawn(() => mount(Card, host, {}));
  expect(screen.getByRole('region', { name: 'Card' })).toContainElement(button);
  button.click();
  expect(press).toHaveBeenCalledOnce();
  drawn(() => card.unmount());
  expect([...host.children]).toEqual([button]);
  expect(() => card.unmount()).not.toThrow();
});

it('changes some props, or gives all of them again', () => {
  const card = drawn(() => mount(Card, host, { count: 4, title: 'One' }));
  drawn(() => card.update({ count: 5 }));
  expect(screen.getByRole('status')).toHaveTextContent('5');
  expect(screen.getByTitle('One')).toBeVisible();
  drawn(() => card.replace({ title: 'Two' }));
  expect(screen.getByRole('status')).toHaveTextContent('1');
});

it('reads classes, styles and names the way other frameworks write them', () => {
  drawn(() =>
    mount(Card, host, {
      class: 'wide',
      style: 'margin-top: 4px; --size: 2px',
      'data-kind': 'a',
    }),
  );
  const card = screen.getByRole('region', { name: 'Card' });
  expect(card).toHaveClass('wide');
  expect(card).toHaveAttribute('data-kind', 'a');
  expect(card.style.marginTop).toBe('4px');
  expect(card.style.getPropertyValue('--size')).toBe('2px');
});

it('shows elements of the page wherever React content can stand', () => {
  drawn(() =>
    mount(Card, host, {
      icon: element('<b title="icon"></b>'),
      items: [{ id: 'a', mark: element('<b title="mark"></b>') }],
      cell: () => element('<b title="cell"></b>'),
    }),
  );
  for (const title of ['icon', 'mark', 'cell'])
    expect(screen.getByTitle(title)).toBeInTheDocument();
});

it('leaves values without elements alone, so nothing starts over', () => {
  const started = vi.fn<(items: readonly string[]) => void>();
  function List({ items }: { items: readonly string[] }) {
    useEffect(() => started(items), [items]);
    return null;
  }
  const items = ['a', 'b'];
  const list = drawn(() => mount(List, host, { items }));
  drawn(() => list.update({}));
  expect(started).toHaveBeenCalledOnce();
  expect(started.mock.calls[0]?.[0]).toBe(items);
});

it('keeps the caret in place when the page answers later', async () => {
  const user = userEvent.setup();
  let value = 'Ada';
  const field = drawn(() =>
    mount(Field, host, {
      value,
      onValueChange: (next) => {
        value = next;
        void Promise.resolve().then(() => field.update({ value }));
      },
    }),
  );
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Name' });
  await user.type(input, 'nn', { initialSelectionStart: 1, initialSelectionEnd: 1 });
  expect(input).toHaveValue('Annda');
  expect(input.selectionStart).toBe(3);
});

it('goes back to the given value when the page refuses the new one', async () => {
  const user = userEvent.setup();
  drawn(() => mount(Field, host, { value: 'Ada', onValueChange: vi.fn<() => void>() }));
  const input = screen.getByRole('textbox', { name: 'Name' });
  await user.type(input, 'x');
  await waitFor(() => expect(input).toHaveValue('Ada'));
});
