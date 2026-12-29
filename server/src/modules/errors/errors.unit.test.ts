import { expect, it, vi } from 'vitest';
import { cleanMessage, cleanStack, fingerprintOf } from './errors.clean.ts';
import { makeNotifier } from './errors.notify.ts';

const ok = async () => new Response(null, { status: 204 });
const broken = async () => new Response(null, { status: 500 });
const bodyOf = (call: unknown[] | undefined) => {
  const init = call?.[1];
  return typeof init === 'object' && init !== null && 'body' in init ? String(init.body) : '';
};

it('keeps nothing personal', () => {
  const text = cleanMessage(
    'Failed for ada@example.com at https://site.com/login?token=abc\nwith key a1b2c3d4e5f6a7b8c9d0e1f2a3b4',
  );
  expect(text).toBe('Failed for [email] at https://site.com/login with key [secret]');
  expect(cleanMessage('\u0000')).toBe('Unknown problem');
  expect(cleanStack('x'.repeat(9000))).toHaveLength(4000);
  expect(cleanStack(undefined)).toBeNull();
});

it('sees the same problem again, also after a new release', () => {
  const one = fingerprintOf(
    'website',
    'Row 12 is missing',
    'E\n at f (/assets/dock-AbCd1234.js:1:20)',
  );
  const two = fingerprintOf(
    'website',
    'Row 7 is missing',
    'E\n at f (/assets/dock-ZyXw9876.js:3:4)',
  );
  expect(one.equals(two)).toBe(true);
  expect(one.equals(fingerprintOf('website', 'Row 7 is gone', null))).toBe(false);
  expect(one.equals(fingerprintOf('server', 'Row 12 is missing', null))).toBe(false);
});

it('writes to Slack and Discord in their own words, and calls nobody', async () => {
  const send = vi.fn<typeof fetch>(ok);
  await makeNotifier('https://hooks.slack.com/x', { send })('Hi <!channel>');
  expect(bodyOf(send.mock.calls[0])).toBe('{"text":"Hi &lt;!channel&gt;"}');
  await makeNotifier('https://discord.com/api/webhooks/x', { send })('Hi @everyone');
  expect(JSON.parse(bodyOf(send.mock.calls[1]))).toEqual({
    content: 'Hi @everyone',
    allowed_mentions: { parse: [] },
  });
});

it('stays quiet without an address, and after ten in an hour', async () => {
  const send = vi.fn<typeof fetch>(ok);
  await makeNotifier(null, { send })('Hi');
  expect(send).not.toHaveBeenCalled();
  let time = 0;
  const notify = makeNotifier('https://hooks.slack.com/x', { send, now: () => time });
  for (let at = 0; at < 15; at += 1) void notify('Hi');
  expect(send).toHaveBeenCalledTimes(10);
  time = 3_600_001;
  await notify('Hi');
  expect(send).toHaveBeenCalledTimes(11);
});

it('says when the message did not arrive', async () => {
  const notify = makeNotifier('https://hooks.slack.com/x', { send: broken });
  await expect(notify('Hi')).rejects.toThrow('500');
});
