import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { AvatarGroup } from './avatar-group.component';

const people = [
  'Mina Okafor',
  'Theo Lind',
  'Lena Fuchs',
  'Sami Haddad',
  'Aiko Mori',
  'Ravi Sen',
].map((name) => ({ id: name, name, detail: 'Editor' }));
const trigger = () => screen.getByRole('button', { name: /^Editors: Mina Okafor, Theo Lind/ });

describe('AvatarGroup', () => {
  it('names everybody on one button and counts the rest', () => {
    render(<AvatarGroup label="Editors" people={people} />);
    expect(trigger()).toHaveTextContent('+2');
    expect(trigger()).toHaveAccessibleName(/Ravi Sen$/);
  });

  it('opens a list of everybody, and Escape returns the focus', async () => {
    render(<AvatarGroup label="Editors" people={people} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    const list = await screen.findByRole('list', { name: 'Editors' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    await userEvent.keyboard('{Escape}');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveFocus();
  });

  it('shows every face exactly once, open or closed', async () => {
    render(<AvatarGroup label="Editors" people={people.slice(0, 4)} />);
    expect(screen.getAllByText('TL')).toHaveLength(1);
    await userEvent.click(trigger());
    expect(screen.getAllByText('TL')).toHaveLength(1);
  });

  it('closes with a click somewhere else', async () => {
    render(
      <>
        <AvatarGroup label="Editors" people={people} />
        <p>Outside</p>
      </>,
    );
    await userEvent.click(trigger());
    await userEvent.click(screen.getByText('Outside'));
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('has no automatic accessibility violations while open', async () => {
    const { container } = render(<AvatarGroup label="Editors" people={people} />);
    await userEvent.click(trigger());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
