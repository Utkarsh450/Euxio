import { ask, ResponseError } from './account.api';
import { useAccountStore } from './account.store';

/** Asks our server something for the person who is logged in. Notices when their login has ended. */
export async function accountRequest(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await ask(path, init);
  } catch (error) {
    if (error instanceof ResponseError && error.status === 401) {
      void useAccountStore.getState().check();
    }
    throw error;
  }
}
