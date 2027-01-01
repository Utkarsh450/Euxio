import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const started = vi.fn<() => void>();
const activation = { isActive: true };

/** Just enough of the browser's audio to count the notes that play. */
class FakeAudio {
  currentTime = 0;
  sampleRate = 100;
  state = 'running';
  destination = {};
  private readonly value = { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  private readonly node = {
    connect() {},
    frequency: this.value,
    gain: this.value,
    Q: this.value,
    threshold: this.value,
    ratio: this.value,
    attack: this.value,
    release: this.value,
  };
  createOscillator() {
    return { ...this.node, start: started, stop() {} };
  }
  createBufferSource() {
    return { ...this.node, start() {} };
  }
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) };
  }
  createGain() {
    return this.node;
  }
  createBiquadFilter() {
    return { ...this.node };
  }
  createDynamicsCompressor() {
    return this.node;
  }
  createConvolver() {
    return { ...this.node };
  }
}

beforeEach(() => {
  vi.resetModules();
  started.mockClear();
  activation.isActive = true;
  vi.stubGlobal('AudioContext', FakeAudio);
  Object.defineProperty(navigator, 'userActivation', { value: activation, configurable: true });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'userActivation');
});

it('stays silent until it is turned on, and after it is turned off', async () => {
  const { playSound, setSounds } = await import('./index');
  playSound('pop');
  expect(started).not.toHaveBeenCalled();
  setSounds(true);
  playSound('pop');
  playSound('success');
  expect(started).toHaveBeenCalledTimes(3);
  setSounds(false);
  playSound('on');
  expect(started).toHaveBeenCalledTimes(3);
});

it('never plays by itself, nor the same sound twice at once', async () => {
  const { playSound, setSounds } = await import('./index');
  setSounds(true);
  activation.isActive = false;
  playSound('pop');
  expect(started).not.toHaveBeenCalled();
  activation.isActive = true;
  playSound('pop');
  playSound('pop');
  expect(started).toHaveBeenCalledOnce();
});

it('does not break anything where there is no audio', async () => {
  vi.stubGlobal('AudioContext', undefined);
  const { playSound, setSounds } = await import('./index');
  setSounds(true);
  expect(() => playSound('pop')).not.toThrow();
});

it('gets ready once someone moves, before the first sound', async () => {
  vi.useFakeTimers();
  // The tests above have turned sounds on too. They get theirs first.
  window.dispatchEvent(new Event('pointermove'));
  vi.runAllTimers();
  const made = vi.fn<() => void>();
  vi.stubGlobal(
    'AudioContext',
    class extends FakeAudio {
      constructor() {
        super();
        made();
      }
    },
  );
  const { playSound, setSounds } = await import('./index');
  setSounds(true);
  vi.runAllTimers();
  expect(made).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('pointermove'));
  vi.runAllTimers();
  expect(made).toHaveBeenCalledOnce();
  expect(started).not.toHaveBeenCalled();
  playSound('pop');
  expect(made).toHaveBeenCalledOnce();
  expect(started).toHaveBeenCalledOnce();
  vi.useRealTimers();
});
