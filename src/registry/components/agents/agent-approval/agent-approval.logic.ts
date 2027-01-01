import { statusWords } from '@/registry/core/agent-status';
import type { AgentApprovalProps } from './agent-approval.types';

/** From here on, people hear that the time runs out. */
const SOON = 30;

/** 75 becomes "1:15". */
export function clockText(seconds: number): string {
  const all = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, '0')}`;
}

type Spoken = Pick<
  AgentApprovalProps,
  'title' | 'status' | 'danger' | 'agent' | 'expiresIn' | 'pending' | 'error'
>;

/** One sentence for screen readers. It changes with what matters, not with every second. */
export function announce(ask: Spoken): string {
  const { title, status, danger, agent, expiresIn, pending, error } = ask;
  if (status !== 'waiting') return `${statusWords[status]}: ${title}`;
  if (pending) return pending === 'approve' ? 'Approving' : 'Rejecting';
  if (error) return `Did not work: ${error}`;
  const who = agent ? `${agent.name} needs your approval` : 'Needs your approval';
  const soon =
    expiresIn !== undefined && expiresIn <= SOON ? `. Less than ${SOON} seconds left` : '';
  return `${who}: ${title}${danger ? '. Risky' : ''}${soon}`;
}
