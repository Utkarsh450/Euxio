import { Send } from 'lucide-react';
import { Link } from 'react-router';
import { Account } from '@/modules/account';
import { ThemePicker } from '@/modules/theme-picker';
import { takesDesigns } from '@/shared/config/design-uploads';
import { SocialButtons } from './social-buttons.component';

export function HeaderActions() {
  return (
    <>
      {/* The footer has them too, so small screens keep their room for the rest. */}
      <SocialButtons className="inline-flex size-11 hover-pop cursor-pointer items-center justify-center rounded-full bg-muted hover:bg-secondary max-lg:hidden" />
      <ThemePicker />
      {takesDesigns && (
        <Link
          to="/request"
          title="Ask us to show your design"
          className="group inline-flex min-h-11 min-w-11 hover-pop items-center justify-center gap-2 rounded-full bg-muted px-4 text-small font-medium hover:bg-secondary max-[340px]:hidden max-md:px-0"
        >
          <Send
            aria-hidden
            className="size-4 transition-transform duration-300 ease-spring motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          />
          <span className="max-md:sr-only">Request</span>
        </Link>
      )}
      <Account />
    </>
  );
}
