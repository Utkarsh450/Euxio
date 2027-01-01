import { loudness } from './voice-note.audio';
import type { VoiceCapture, VoiceNoteFailure } from './voice-note.types';

export function failureReason(error: unknown): VoiceNoteFailure {
  const name = typeof error === 'object' && error && 'name' in error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError') return 'no-microphone';
  if (name === 'NotSupportedError') return 'unsupported';
  return 'failed';
}

/** Records from the microphone. Nothing leaves the browser. */
export async function captureMicrophone(): Promise<VoiceCapture> {
  // Missing on http pages and in older browsers.
  if (!('mediaDevices' in navigator) || !('MediaRecorder' in window)) {
    throw new DOMException('Recording is not available', 'NotSupportedError');
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const stopTracks = () => stream.getTracks().forEach((track) => track.stop());

  try {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    // Long enough to hear everything between two bars.
    analyser.fftSize = 4096;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);

    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    recorder.addEventListener('dataavailable', ({ data }) => chunks.push(data));
    recorder.start();

    const release = () => {
      stopTracks();
      if (context.state !== 'closed') void context.close();
    };

    return {
      readLevel() {
        analyser.getFloatTimeDomainData(samples);
        return loudness(samples);
      },
      stop: () =>
        new Promise((resolve) => {
          const finish = () => {
            release();
            resolve(new Blob(chunks, { type: recorder.mimeType }));
          };
          // Unplugging the microphone stops the recorder before we do.
          if (recorder.state === 'inactive') finish();
          else {
            recorder.addEventListener('stop', finish, { once: true });
            recorder.stop();
          }
        }),
      cancel() {
        if (recorder.state !== 'inactive') recorder.stop();
        release();
      },
    };
  } catch (error) {
    stopTracks();
    throw error;
  }
}
