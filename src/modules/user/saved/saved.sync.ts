import { sendChanges } from './saved.api';
import { receive } from './saved.list';
import { useSavedStore } from './saved.store';

let busy = false;
let again = false;

/** Brings this browser and the account together. Only one request runs at a time, so answers stay in order. */
export async function syncSaved(): Promise<void> {
  if (busy) {
    again = true;
    return;
  }
  busy = true;
  try {
    do {
      again = false;
      const { owner, changes } = useSavedStore.getState();
      if (owner === null) break;
      // oxlint-disable-next-line no-await-in-loop -- the next request needs this answer
      const slugs = await sendChanges(changes);
      useSavedStore.setState((now) =>
        // Someone else may have logged in while we waited.
        now.owner === owner ? { ...receive(now, changes, slugs), failed: false } : now,
      );
    } while (again);
  } catch {
    // The changes stay in the browser until the next try.
    useSavedStore.setState({ failed: true });
  } finally {
    busy = false;
  }
}
