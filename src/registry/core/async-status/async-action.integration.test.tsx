import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAsyncAction } from './async-action.hook';

describe('useAsyncAction', () => {
  it('reports success with the value, and errors with their message', async () => {
    const { result } = renderHook(() => useAsyncAction());
    await act(async () => {
      expect(await result.current.run(() => 4)).toEqual({ ok: true, value: 4 });
    });
    expect(result.current.status).toBe('success');
    await act(async () => {
      await result.current.run(() => Promise.reject(new Error('Offline')));
    });
    expect(result.current).toMatchObject({ status: 'error', error: 'Offline' });
  });

  it('cancels and ignores an older run', async () => {
    const { result } = renderHook(() => useAsyncAction());
    let failFirst: ((error: Error) => void) | undefined;
    let firstSignal: AbortSignal | undefined;
    await act(async () => {
      const first = result.current.run((signal) => {
        firstSignal = signal;
        return new Promise((_, reject) => {
          failFirst = reject;
        });
      });
      const second = result.current.run(() => 'new');
      failFirst?.(new Error('Old'));
      expect(await first).toEqual({ ok: false });
      await second;
    });
    expect(firstSignal?.aborted).toBe(true);
    expect(result.current.status).toBe('success');
  });
});
