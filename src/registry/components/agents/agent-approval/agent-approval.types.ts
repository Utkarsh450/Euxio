import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { AgentIdentity, AgentStatus } from '@/registry/core/agent-status';

export type ApprovalStatus = Extract<AgentStatus, 'waiting' | 'approved' | 'rejected' | 'expired'>;

export interface AgentApprovalProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'title' | 'children'
> {
  /** What it wants to do, for example "Delete 214 rows". */
  title: string;
  /** What it does that to, for example "customers, production". */
  target: string;
  /** What happens then, for example "Cannot be undone". */
  effect: ReactNode;
  status: ApprovalStatus;
  /** What kind of thing it touches, as a small icon next to the title. */
  icon?: ReactNode;
  /** The exact command or text. */
  command?: string;
  /** Marks it as risky, to see and to hear. */
  danger?: boolean;
  /** Who asks. */
  agent?: AgentIdentity | undefined;
  /** Seconds that are left. You count, it only shows them. */
  expiresIn?: number | undefined;
  /** Your request is on its way. The buttons wait. */
  pending?: 'approve' | 'reject' | undefined;
  /** Why your request did not work. The buttons stay, so people can try again. */
  error?: string | undefined;
  /** Shown once it is decided, for example "By Ada, 10:42". */
  note?: string | undefined;
  onApprove: () => void;
  /** With what the person wrote, if anything. */
  onReject: (reason?: string) => void;
  /** Saves a changed command. It does not approve it. Without it there is no Edit button. */
  onEdit?: ((command: string) => void) | undefined;
}
