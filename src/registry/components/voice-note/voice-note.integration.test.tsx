import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VoiceNote } from './voice-note.component';
import type {
  VoiceCapture,
  VoiceNoteActions,
  VoiceNoteProps,
  VoiceRecording,
} from './voice-note.types';

const revoke = vi.fn<(url: string) => void>();
const blob = new Blob(['sound']);

function setup(props: VoiceNoteProps = {}) {
  const source = {
    readLevel: vi.fn<() => number>(() => 0.5),
    stop: vi.fn<() => Promise<Blob>>(() => Promise.resolve(blob)),
    cancel: vi.fn<() => void>(),
  } satisfies VoiceCapture;
  const capture = vi.fn<() => Promise<VoiceCapture>>(() => Promise.resolve(source));
  const onRecord = vi.fn<(recording: VoiceRecording) => void>();
  const view = render(<VoiceNote capture={capture} onRecord={onRecord} {...props} />);
  return { ...view, source, capture, onRecord };
}

const button = () =>
  screen.getByRole('button', { name: /hold to record|finish|cancel recording|try again/i });
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('VoiceNote', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    URL.createObjectURL = vi.fn<() => string>(() => 'blob:note');
    URL.revokeObjectURL = revoke;
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('records while held and finishes on release', async () => {
    const { source, onRecord } = setup();
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(2000);
    expect(screen.getByText(/slide to cancel/i)).toBeVisible();
    fireEvent.pointerUp(button());
    await wait(0);

    expect(source.stop).toHaveBeenCalledOnce();
    expect(onRecord).toHaveBeenCalledExactlyOnceWith({ blob, duration: 2 });
    expect(screen.getByRole('button', { name: 'Play recording' })).toBeVisible();
    expect(screen.getByText('Recorded 0:02')).toBeInTheDocument();
  });

  it('throws the recording away when you slide left and let go', async () => {
    const { source, onRecord } = setup();
    fireEvent.pointerDown(button(), { button: 0, clientX: 300 });
    await wait(1000);
    fireEvent.pointerMove(button(), { clientX: 200 });
    expect(screen.getByText('Let go to cancel')).toBeVisible();
    fireEvent.pointerUp(button());
    await wait(0);
    expect(source.cancel).toHaveBeenCalledOnce();
    expect(source.stop).not.toHaveBeenCalled();
    expect(onRecord).not.toHaveBeenCalled();
    expect(button()).toHaveTextContent('Hold to record');
  });

  it('still records if you slide back before letting go', async () => {
    const { source } = setup();
    fireEvent.pointerDown(button(), { button: 0, clientX: 300 });
    await wait(1000);
    fireEvent.pointerMove(button(), { clientX: 200 });
    fireEvent.pointerMove(button(), { clientX: 290 });
    fireEvent.pointerUp(button());
    await wait(0);
    expect(source.stop).toHaveBeenCalledOnce();
  });

  it('keeps recording after a quick press, until the next press', async () => {
    const { source } = setup();
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(100);
    fireEvent.pointerUp(button());
    await wait(3000);
    expect(source.stop).not.toHaveBeenCalled();
    expect(screen.getByText('Press again to finish')).toBeVisible();

    fireEvent.pointerDown(button(), { button: 0 });
    await wait(0);
    expect(source.stop).toHaveBeenCalledOnce();
  });

  it('works with the Space key, ignores repeats and moves focus to the player', async () => {
    const { capture } = setup();
    button().focus();
    fireEvent.keyDown(button(), { key: ' ' });
    await wait(500);
    fireEvent.keyDown(button(), { key: ' ', repeat: true });
    await wait(500);
    fireEvent.keyUp(button(), { key: ' ' });
    await wait(0);
    expect(capture).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Play recording' })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Delete recording' }));
    await wait(0);
    expect(button()).toHaveFocus();
    expect(revoke).toHaveBeenCalledWith('blob:note');
  });

  it('works with a screen reader click', async () => {
    const { source } = setup();
    fireEvent.click(button(), { detail: 0 });
    await wait(1000);
    fireEvent.click(button(), { detail: 0 });
    await wait(0);
    expect(source.stop).toHaveBeenCalledOnce();
  });

  it('stops by itself at the time limit', async () => {
    const { onRecord } = setup({ maxDuration: 1 });
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(1500);
    expect(onRecord).toHaveBeenCalledExactlyOnceWith({ blob, duration: 1 });
  });

  it('throws the recording away with Escape', async () => {
    const { source, onRecord } = setup();
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(1000);
    fireEvent.keyDown(button(), { key: 'Escape' });
    await wait(0);
    expect(source.cancel).toHaveBeenCalledOnce();
    expect(onRecord).not.toHaveBeenCalled();
    expect(button()).toHaveTextContent('Hold to record');
  });

  it('explains a blocked microphone and can try again', async () => {
    const capture = vi
      .fn<() => Promise<VoiceCapture>>()
      .mockRejectedValue(new DOMException('', 'NotAllowedError'));
    setup({ capture });
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(0);
    fireEvent.pointerUp(button());
    expect(screen.getByRole('alert')).toHaveTextContent('Microphone access is blocked');
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(0);
    expect(capture).toHaveBeenCalledTimes(2);
  });

  it('does not start if it was cancelled while asking for the microphone', async () => {
    const { source } = setup({
      capture: () =>
        new Promise((resolve) => {
          setTimeout(() => resolve(late), 1000);
        }),
    });
    const late = { ...source, cancel: vi.fn<() => void>() };
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(100);
    fireEvent.pointerUp(button());
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(1000);
    expect(late.cancel).toHaveBeenCalledOnce();
    expect(button()).toHaveTextContent('Hold to record');
  });

  it('lets go of the microphone when it is removed', async () => {
    const { source, unmount } = setup();
    fireEvent.pointerDown(button(), { button: 0 });
    await wait(500);
    unmount();
    expect(source.cancel).toHaveBeenCalledOnce();
  });

  it('can be controlled from outside, and disabled', async () => {
    const actionsRef = createRef<VoiceNoteActions>();
    const { source } = setup({ actionsRef, disabled: true });
    expect(button()).toBeDisabled();
    act(() => actionsRef.current?.start());
    await wait(500);
    act(() => actionsRef.current?.stop());
    await wait(0);
    expect(source.stop).toHaveBeenCalledOnce();
  });

  it('has no automatic accessibility violations before and after recording', async () => {
    const { container } = setup();
    vi.useRealTimers();
    expect((await axe.run(container)).violations).toEqual([]);
    fireEvent.click(button(), { detail: 0 });
    await screen.findByText('Recording');
    fireEvent.click(button(), { detail: 0 });
    await screen.findByRole('button', { name: 'Play recording' });
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
