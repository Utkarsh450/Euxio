import type { AgentStatus } from './agent-status.types';

/** The same word for the same state everywhere, to see and to hear. */
export const statusWords: Readonly<Record<AgentStatus, string>> = {
  queued: 'Queued',
  running: 'Running',
  waiting: 'Needs you',
  done: 'Done',
  failed: 'Failed',
  stopped: 'Stopped',
  approved: 'Approved',
  rejected: 'Rejected',
  expired: 'Expired',
};
