import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useCopy } from '.';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('says for a moment that it worked, or that it did not', async () => {
  const send = vi.fn<(text: string) => Promise<void>>().mockResolvedValue();
  const { result } = renderHook(() => useCopy(send));
  await act(async () => result.current.copy('hello'));
  expect(send).toHaveBeenCalledWith('hello');
  expect(result.current.state).toBe('copied');
  act(() => void vi.advanceTimersByTime(1000));
  send.mockRejectedValue(new Error('no'));
  await act(async () => result.current.copy('again'));
  act(() => void vi.advanceTimersByTime(1000));
  expect(result.current.state).toBe('failed');
  act(() => void vi.advanceTimersByTime(1000));
  expect(result.current.state).toBe('idle');
});
