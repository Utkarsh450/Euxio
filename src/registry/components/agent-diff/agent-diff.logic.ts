import type { AgentStatus } from '@/registry/core/agent-status';
import type { DiffFile } from './agent-diff.types';

export const filesText = (count: number) => `${count} ${count === 1 ? 'file' : 'files'}`;

/** The name, and what happened to the file and where. */
export function nameOf({ path, oldPath, change }: Pick<DiffFile, 'path' | 'oldPath' | 'change'>) {
  const cut = path.lastIndexOf('/');
  const folder = path.slice(0, Math.max(0, cut));
  const place = {
    added: folder ? `New in ${folder}` : 'New file',
    removed: folder ? `Removed from ${folder}` : 'Removed',
    renamed: oldPath ? `Was ${oldPath}` : 'Renamed',
    edited: folder || 'Edited',
  }[change];
  return { name: path.slice(cut + 1), place };
}

/** Where the review as a whole is. */
export function reviewOf(files: readonly DiffFile[]) {
  const count = (status: DiffFile['status']) =>
    files.filter((file) => file.status === status).length;
  const [waiting, approved, rejected] = [count('waiting'), count('approved'), count('rejected')];
  let overall: AgentStatus = 'done';
  if (waiting > 0) overall = 'waiting';
  else if (rejected === 0) overall = 'approved';
  else if (approved === 0) overall = 'rejected';
  return {
    waiting,
    overall,
    /** Only when the answers differ, one word is not enough. */
    words: overall === 'done' ? `${approved} approved, ${rejected} rejected` : undefined,
  };
}

/** For screen readers. */
export function announce(files: readonly DiffFile[]): string {
  if (files.length === 0) return 'No files changed';
  const failed = files.filter(({ error, pending }) => error && !pending);
  const [first] = failed;
  if (first) {
    const others = failed.length > 1 ? `, and ${filesText(failed.length - 1)} more` : '';
    return `Did not work: ${nameOf(first).name}${others}. ${first.error ?? ''}`;
  }
  const { waiting, words, overall } = reviewOf(files);
  if (waiting > 0) return `${waiting} of ${filesText(files.length)} need your approval`;
  return words ?? (overall === 'approved' ? 'All files approved' : 'All files rejected');
}
