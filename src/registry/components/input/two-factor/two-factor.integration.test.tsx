import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { TwoFactor } from './two-factor.component';
import type { TwoFactorProps } from './two-factor.types';

const url = 'otpauth://totp/a?secret=JBSWY3DP';
const setup = (props: Partial<TwoFactorProps> = {}) =>
  render(<TwoFactor setupUrl={url} onVerify={() => {}} {...props} />);
const field = () => screen.getByRole('textbox', { name: '6-digit code' });

it('goes from the code to the digits to on, and off again', async () => {
  const onOnChange = vi.fn<(on: boolean) => void>();
  const onVerify = vi.fn<TwoFactorProps['onVerify']>();
  const { container } = setup({ onOnChange, onVerify });
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'I scanned it' }));
  expect(field()).toHaveFocus();
  await userEvent.paste('482 917');
  expect(onVerify).toHaveBeenCalledExactlyOnceWith('482917', { signal: expect.any(AbortSignal) });
  const off = await screen.findByRole('button', { name: 'Turn off' });
  expect(off).not.toHaveFocus();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(off);
  expect(screen.getByRole('button', { name: 'I scanned it' })).toBeInTheDocument();
  expect(onOnChange.mock.calls).toEqual([[true], [false]]);
});

it('says why a code did not work, and takes the next one', async () => {
  const onVerify = vi
    .fn<TwoFactorProps['onVerify']>()
    .mockRejectedValueOnce(new Error('Too old. Try again.'));
  setup({ onVerify });
  await userEvent.click(screen.getByRole('button', { name: 'I scanned it' }));
  await userEvent.keyboard('111111');
  await vi.waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Too old'));
  expect(field()).toHaveValue('');
  expect(field()).toHaveFocus();
  await userEvent.keyboard('222222');
  expect(await screen.findByRole('button', { name: 'Turn off' })).toBeInTheDocument();
});

it('goes back to the QR code, and copies the key', async () => {
  const user = userEvent.setup();
  setup();
  await user.click(screen.getByRole('button', { name: 'I scanned it' }));
  await user.click(screen.getByRole('button', { name: 'Back' }));
  await user.click(screen.getByRole('button', { name: /^Copy the key/ }));
  expect(await navigator.clipboard.readText()).toBe('JBSWY3DP');
});
