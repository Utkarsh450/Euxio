import { expect, it } from 'vitest';
import { addressOf, check, messageFor } from './requests.check';
import { fit } from './requests.picture';

const good = {
  title: 'Glass clock',
  url: 'https://ada.design',
  idea: 'The light moves with time',
  maker: 'Ada',
  makerUrl: '',
  mayShow: true,
};

it('has nothing to say about a complete request', () => {
  expect(check(good, true)).toEqual({});
});

it.each([
  ['title', { title: ' a ' }],
  ['url', { url: 'http://ada.design' }],
  ['url', { url: 'https://localhost' }],
  ['url', { url: 'ada' }],
  ['maker', { maker: ' ' }],
  ['makerUrl', { makerUrl: '@ada' }],
  ['makerUrl', { makerUrl: 'javascript:alert(1)' }],
  ['idea', { idea: 'Nice' }],
  ['mayShow', { mayShow: false }],
])('explains a wrong %s', (field, wrong) => {
  expect(Object.keys(check({ ...good, ...wrong }, true))).toEqual([field]);
});

it('adds the start of an address that people leave out', () => {
  expect(addressOf(' x.com/ada ')).toBe('https://x.com/ada');
  expect(addressOf('http://ada.design')).toBe('http://ada.design');
  expect(addressOf('  ')).toBe('');
  expect(check({ ...good, url: 'ada.design', makerUrl: 'x.com/ada' }, true)).toEqual({});
});

it('needs a picture', () => {
  expect(Object.keys(check(good, false))).toEqual(['picture']);
});

it('makes a picture smaller, never larger', () => {
  expect(fit(2880, 1800)).toEqual({ width: 1440, height: 900 });
  expect(fit(600, 3000)).toEqual({ width: 288, height: 1440 });
  expect(fit(640, 400)).toEqual({ width: 640, height: 400 });
});

it('has words for what the server says, and for silence', () => {
  expect(messageFor('already_here')).toContain('already here');
  expect(messageFor(null)).toContain('try again');
  expect(messageFor('something_new')).toBe(messageFor(null));
});
