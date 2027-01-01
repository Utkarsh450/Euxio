import { afterEach, expect, it, vi } from 'vitest';
import { liveCommit, look, waitUntil } from './look';

const page = { path: '/a', type: 'text/html', includes: 'Dock' };
const answerWith = (body: string, init: ResponseInit) =>
  vi.stubGlobal('fetch', async () => new Response(body, init));
const html = { headers: { 'content-type': 'text/html; charset=utf-8' } };

afterEach(() => vi.unstubAllGlobals());

it('is content with the right page', async () => {
  answerWith('<h1>Dock</h1>', html);
  expect(await look('https://a.test', page)).toBeNull();
});

it('says what is wrong: an error, another kind of file, missing words, or silence', async () => {
  answerWith('', { ...html, status: 500 });
  expect(await look('https://a.test', page)).toBe('/a answered 500');
  answerWith('{}', { headers: { 'content-type': 'application/json' } });
  expect(await look('https://a.test', page)).toBe('/a is application/json, not text/html');
  answerWith('<h1>Oops</h1>', html);
  expect(await look('https://a.test', page)).toBe('/a does not include Dock');
  vi.stubGlobal('fetch', () => Promise.reject(new Error('no route')));
  expect(await look('https://a.test', page)).toBe('/a did not answer: no route');
});

it('reads which commit is live, and does not mind when nobody says', async () => {
  answerWith('{"commit":"abc"}', {});
  expect(await liveCommit('https://a.test')).toBe('abc');
  answerWith('{"commit":null}', {});
  expect(await liveCommit('https://a.test')).toBeNull();
  answerWith('<html>', {});
  expect(await liveCommit('https://a.test')).toBeNull();
});

it('asks again, but not for ever', async () => {
  let asked = 0;
  const third = async () => (asked += 1) === 3;
  expect(await waitUntil(third, { tries: 5, pause: 1 })).toBe(true);
  expect(asked).toBe(3);
  expect(await waitUntil(async () => false, { tries: 2, pause: 1 })).toBe(false);
});
