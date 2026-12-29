import { expect, it, vi } from 'vitest';
import { countInMemory, countTogether, type HitCounter } from './hits.ts';

it('counts each visitor alone and starts again after the time is over', async () => {
  let time = 0;
  const counter = countInMemory(() => time);
  expect(await counter.count('ada', 1000)).toEqual({ current: 1, ttl: 1000 });
  time = 400;
  expect(await counter.count('ada', 1000)).toEqual({ current: 2, ttl: 600 });
  expect(await counter.count('bob', 1000)).toEqual({ current: 1, ttl: 1000 });
  time = 1000;
  expect(await counter.count('ada', 1000)).toEqual({ current: 1, ttl: 1000 });
});

it('forgets the oldest visitors before it fills the memory', async () => {
  const counter = countInMemory(() => 0);
  await counter.count('first', 1000);
  await Promise.all(
    Array.from({ length: 10_000 }, async (_, at) => counter.count(`visitor ${at}`, 1000)),
  );
  expect(await counter.count('visitor 9999', 1000)).toMatchObject({ current: 2 });
  expect(await counter.count('first', 1000)).toMatchObject({ current: 1 });
});

it('goes on counting by itself when Redis is away or fails', async () => {
  let ready = true;
  const count = vi.fn<HitCounter['count']>(async () => ({ current: 50, ttl: 10 }));
  const onProblem = vi.fn<(error: unknown) => void>();
  const counter = countTogether({ isReady: () => ready, count }, onProblem);
  expect(await counter.count('ada', 1000)).toEqual({ current: 50, ttl: 10 });

  count.mockRejectedValueOnce(new Error('Too slow'));
  expect(await counter.count('ada', 1000)).toMatchObject({ current: 1 });
  expect(onProblem).toHaveBeenCalledOnce();

  ready = false;
  expect(await counter.count('ada', 1000)).toMatchObject({ current: 2 });
  expect(count).toHaveBeenCalledTimes(2);
});
