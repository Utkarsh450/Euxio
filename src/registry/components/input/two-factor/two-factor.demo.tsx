import { useState } from 'react';
import { DemoStage, fakeRequest, SwitchSetting } from '@/registry/demo-kit';
import { TwoFactor } from './two-factor.component';
import { twoFactorMeta } from './two-factor.meta';

/** Made up. Nothing is protected by it. */
const SETUP = 'otpauth://totp/Euxio:demo@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Euxio';

export function TwoFactorDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      name={twoFactorMeta.name}
      settings={<SwitchSetting label="Refuse the code" checked={fails} onChange={setFails} />}
    >
      <TwoFactor
        setupUrl={SETUP}
        onVerify={async (_code, { signal }) => {
          await fakeRequest(signal, 1300);
          if (fails) throw new Error('That code didn’t work. Try again.');
        }}
      />
    </DemoStage>
  );
}
