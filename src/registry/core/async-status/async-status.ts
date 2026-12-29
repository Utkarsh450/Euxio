import type { AsyncStatus } from './async-status.types';

/** True once the work has finished, whether it worked or not. */
export function isSettled(status: AsyncStatus): boolean {
  return status === 'success' || status === 'error';
}
