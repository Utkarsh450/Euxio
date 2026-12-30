import { vi } from 'vitest';

type Report = (entries: { isIntersecting: boolean }[]) => void;

/** For tests of what happens on screen: decides what the page reports, which jsdom cannot know. */
export function mockScreen(isVisible: boolean) {
  const watchers = new Set<Report>();
  class Screen {
    private readonly callback: Report;
    constructor(callback: Report) {
      this.callback = callback;
    }
    observe() {
      watchers.add(this.callback);
      if (isVisible) this.callback([{ isIntersecting: true }]);
    }
    unobserve() {}
    disconnect() {
      watchers.delete(this.callback);
    }
  }
  vi.stubGlobal('IntersectionObserver', Screen);
  return {
    watching: () => watchers.size,
    report: (isIntersecting: boolean) => {
      for (const callback of watchers) callback([{ isIntersecting }]);
    },
  };
}
