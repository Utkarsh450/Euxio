/** Waits like a real server would, and stops early when cancelled. */
export function fakeRequest(signal: AbortSignal, delay = 1100): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, delay);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('Cancelled'));
    });
  });
}
