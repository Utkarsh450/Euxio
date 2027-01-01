import { CloudOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { CalmState } from '@/shared/ui/calm-state';
import { useAccountCheck, useAccountId, useIsAdmin } from './account.hook';

interface AdminGateProps {
  title: string;
  /** The title and lead of the page, while we ask who is here. */
  head: ReactNode;
  /** In the shape of the page, so nothing jumps when it opens. */
  skeleton: ReactNode;
  children: ReactNode;
}

function Checking({ title, head, skeleton }: Omit<AdminGateProps, 'children'>) {
  const { failed, retry } = useAccountCheck();
  return (
    <section aria-label={title} aria-busy={!failed}>
      {head}
      {failed ? (
        <CalmState
          Icon={CloudOff}
          title="We couldn’t check who you are"
          text="Check your connection."
          onRetry={retry}
        />
      ) : (
        skeleton
      )}
    </section>
  );
}

/** Opens a page for the admin only. Our server refuses everyone else too, whatever this shows. */
export function AdminGate({ children, ...page }: AdminGateProps) {
  const person = useAccountId();
  const isAdmin = useIsAdmin();
  if (isAdmin) return children;
  if (person === undefined) return <Checking {...page} />;
  return (
    <>
      <h1 className="text-center text-headline font-medium tracking-tight">{page.title}</h1>
      <p className="mx-auto mt-3 max-w-[34rem] text-center text-body text-balance text-muted-foreground">
        {person === null
          ? 'Log in as the admin to open this page.'
          : 'Only the admin can see this page.'}
      </p>
    </>
  );
}
