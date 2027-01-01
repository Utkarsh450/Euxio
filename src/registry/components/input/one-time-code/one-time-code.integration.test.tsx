import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { OneTimeCode } from './one-time-code.component';

const field = () => screen.getByRole('textbox', { name: 'One-time code' });

describe('OneTimeCode', () => {
  it('checks the code once the last digit is typed', async () => {
    const onComplete = vi.fn<(code: string) => void>();
    render(<OneTimeCode length={4} onComplete={onComplete} />);
    await userEvent.type(field(), '12a3');
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.type(field(), '4');
    expect(onComplete.mock.calls.map(([code]) => code)).toEqual(['1234']);
    expect(await screen.findByText('Verified')).toBeVisible();
  });

  it('accepts a pasted code with spaces', async () => {
    const onComplete = vi.fn<(code: string) => void>();
    render(<OneTimeCode onComplete={onComplete} />);
    await userEvent.click(field());
    await userEvent.paste('123 456');
    expect(onComplete.mock.calls[0]?.[0]).toBe('123456');
  });

  it('clears a wrong code, says why and is ready for the next try', async () => {
    render(<OneTimeCode length={4} onComplete={() => Promise.reject(new Error('Wrong code'))} />);
    await userEvent.type(field(), '1111');
    expect(await screen.findByText('Wrong code')).toBeVisible();
    expect(field()).toHaveValue('');
    expect(field()).toBeInvalid();
    await userEvent.type(field(), '2');
    expect(screen.queryByText('Wrong code')).not.toBeInTheDocument();
    expect(field()).toHaveValue('2');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<OneTimeCode onComplete={() => {}} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
