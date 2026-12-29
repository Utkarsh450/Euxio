import type { AgentComposerProps, ComposerAttachment } from './agent-composer.types';

export function sizeText(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let size = bytes / 1000;
  let unit = 0;
  // 999.6 would be written as 1000.
  while (size >= 999.5 && unit < units.length - 1) {
    size /= 1000;
    unit += 1;
  }
  return `${size < 9.95 ? Number(size.toFixed(1)) : Math.round(size)} ${units[unit]}`;
}

/** The same rules as a file input, for files that were dropped or pasted. */
export function isWelcome({ name, type }: Pick<File, 'name' | 'type'>, accept = ''): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith('.')) return name.toLowerCase().endsWith(rule);
      return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule;
    })
  );
}

const filesText = (count: number) => `${count} ${count === 1 ? 'file' : 'files'}`;

/** What stands in the way of sending, in words. */
export function obstacle(
  value: string,
  attachments: readonly ComposerAttachment[],
  maxLength: number | undefined,
): string | undefined {
  const over = maxLength === undefined ? 0 : value.length - maxLength;
  if (over > 0)
    return `${over.toLocaleString('en')} ${over === 1 ? 'character' : 'characters'} too long`;
  const count = (status: ComposerAttachment['status']) =>
    attachments.filter((file) => file.status === status).length;
  if (count('failed') > 0) return `${filesText(count('failed'))} failed`;
  return count('running') > 0 ? `Adding ${filesText(count('running'))}` : undefined;
}

/** For screen readers. */
export function announce({
  status,
  error,
  attachments = [],
}: Pick<AgentComposerProps, 'status' | 'error' | 'attachments'>): string {
  if (status === 'running') return 'The agent is working';
  if (status === 'failed') return `Not sent. ${error ?? ''}`.trim();
  const failed = attachments.find((file) => file.status === 'failed');
  if (failed) return `${failed.name} failed. ${failed.error ?? ''}`.trim();
  if (attachments.some((file) => file.status === 'running')) return 'Adding files';
  return attachments.length > 0 ? `${filesText(attachments.length)} added` : '';
}
