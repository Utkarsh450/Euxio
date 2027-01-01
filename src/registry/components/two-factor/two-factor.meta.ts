import type { ComponentMeta } from '@/registry/demo-kit';

export const twoFactorMeta: ComponentMeta = {
  slug: 'two-factor',
  name: 'Two-factor',
  description:
    'A real QR code that falls apart into six boxes, checks the digits and locks in green',
  version: '0.1.0',
  topic: 'input',
  group: 'components',
  height: 460,
  keywords: '2fa totp authenticator qr code otp security login verify',
  hint: 'Press “I scanned it”, then type any six digits.',
  round: 26,
  preview: { at: [0.05, 0.05] },
};
