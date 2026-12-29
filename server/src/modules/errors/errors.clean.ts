import { createHash } from 'node:crypto';

const MOST_MESSAGE = 500;
const MOST_STACK = 4000;

/** Takes out what could say who someone is, or let someone in. */
export const withoutSecrets = (text: string) =>
  text
    // Postgres can't keep some of these, and nobody can read them.
    // oxlint-disable-next-line no-control-regex
    .replaceAll(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replaceAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]')
    .replaceAll(/\?[^\s)'"]+/g, '')
    .replaceAll(/\b(?=\w*\d)[\w-]{24,}/g, '[secret]');

export const cleanMessage = (text: string) =>
  withoutSecrets(text).replaceAll(/\s+/g, ' ').trim().slice(0, MOST_MESSAGE) || 'Unknown problem';
export const cleanStack = (text: string | null | undefined) =>
  text ? withoutSecrets(text).slice(0, MOST_STACK) : null;

/** The first place in the code, without what changes with every release. */
function placeIn(stack: string | null) {
  const line = stack?.split('\n').find((one) => /^\s*at |@/.test(one)) ?? '';
  return line.replaceAll(/-[\w-]{8}\.js/g, '.js').replaceAll(/\d+/g, '0');
}

/** The same for the same problem, whatever numbers are in its text. */
export const fingerprintOf = (source: string, message: string, stack: string | null) =>
  createHash('sha256')
    .update(JSON.stringify([source, message.replaceAll(/\d+/g, '0'), placeIn(stack)]))
    .digest();
