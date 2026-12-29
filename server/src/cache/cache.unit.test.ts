import { expect, it, vi } from 'vitest';
import { z } from 'zod';
import { makeCache, type CacheStore } from './cache.ts';

function setup(broken: Partial<CacheStore> = {}) {
  const kept = new Map<string, string>();
  const onProblem = vi.fn<(error: unknown) => void>();
  const store: CacheStore = {
    get: async (key) => kept.get(key) ?? null,
    add: async (key, value) => {
      if (!kept.has(key)) kept.set(key, value);
    },
    set: async (key, value) => {
      kept.set(key, value);
    },
    isReady: () => true,
    close: async () => {},
    ...broken,
  };
  return { kept, onProblem, cache: makeCache(store, onProblem) };
}
const list = z.array(z.string());
const fail = async () => {
  throw new Error('gone');
};

it('asks once, then remembers', async () => {
  const { cache } = setup();
  const load = vi.fn<() => Promise<string[]>>(async () => ['toast']);
  expect(await cache.remember('a', list, load)).toEqual(['toast']);
  expect(await cache.remember('a', list, load)).toEqual(['toast']);
  expect(load).toHaveBeenCalledTimes(1);
});

it('does not keep an old answer that was on its way during a change', async () => {
  const { cache } = setup();
  const answer = Promise.withResolvers<string[]>();
  const load = vi.fn<() => Promise<string[]>>(async () => answer.promise);
  const slow = cache.remember('a', list, load);
  await vi.waitFor(() => expect(load).toHaveBeenCalled());
  await cache.forget('a');
  answer.resolve(['old']);
  expect(await slow).toEqual(['old']);
  expect(await cache.remember('a', list, async () => ['new'])).toEqual(['new']);
});

it('keeps no empty answers, and trusts nothing with a strange shape', async () => {
  const { cache, kept } = setup();
  expect(await cache.remember('nobody', list, async () => null)).toBeNull();
  expect(kept.size).toBe(0);
  kept.set('a', '{"not":"a list"}');
  expect(await cache.remember('a', list, async () => ['real'])).toEqual(['real']);
});

it('goes on without Redis', async () => {
  const failing = setup({ get: fail, add: fail, set: fail });
  expect(await failing.cache.remember('a', list, async () => ['toast'])).toEqual(['toast']);
  await failing.cache.forget('a');
  expect(failing.onProblem).toHaveBeenCalled();
  const get = vi.fn<CacheStore['get']>(async () => null);
  const away = setup({ isReady: () => false, get });
  expect(await away.cache.remember('a', list, async () => ['toast'])).toEqual(['toast']);
  expect(get).not.toHaveBeenCalled();
});

it('passes on problems of the database', async () => {
  const { cache } = setup();
  await expect(cache.remember('a', list, fail)).rejects.toThrow('gone');
});
