import { Account } from '@/modules/user/account';
import { ThemePicker } from '@/modules/site/theme-picker';
import { SocialButtons } from './social-buttons.component';

export function HeaderActions() {
  return (
    <>
      {/* The footer has them too, so small screens keep their room for the rest. */}
      <SocialButtons className="inline-flex size-11 hover-pop cursor-pointer items-center justify-center rounded-full bg-muted hover:bg-secondary max-lg:hidden" />
      <ThemePicker />
      <Account />
    </>
  );
}
