import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach } from 'vitest';

// jsdom cannot draw, so contrast is checked in the real browser tests instead.
axe.configure({ rules: [{ id: 'color-contrast', enabled: false }] });

// jsdom has no matchMedia. Tests can replace this with their own answer.
window.matchMedia ??= (media) =>
  Object.assign(new EventTarget(), {
    matches: false,
    media,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
  });

// jsdom may not support modal dialogs yet, so this covers opening and closing only.
if (!('showModal' in HTMLDialogElement.prototype)) {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
      this.querySelector<HTMLElement>('input, button')?.focus();
    },
    close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
}

// jsdom cannot draw on a canvas, so drawing code gets no context and stops early.
HTMLCanvasElement.prototype.getContext = () => null;

afterEach(cleanup);

// jsdom has no layout, so there are no sizes to report.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

/** The test browser has no layout, so nothing is ever reported as on screen. */
class NeverVisible {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, { IntersectionObserver: NeverVisible });

// jsdom has no layout, so there is nothing to scroll to.
if (!('scrollIntoView' in Element.prototype)) {
  Object.assign(Element.prototype, { scrollIntoView() {} });
}
