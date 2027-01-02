/** Made-up speech: syllables, words, and a breath now and then. A real app gives its microphone. */
export function pretendVoice(): number {
  const now = performance.now() / 1000;
  const sentence = Math.max(0, Math.min(1, Math.sin(now * 1.35) * 1.6 + 0.95));
  const syllable = Math.max(0, Math.sin(now * 11.5) * 0.6 + Math.sin(now * 7.1 + 1) * 0.5) ** 1.4;
  return Math.min(1, sentence * (0.12 + syllable * 1.05));
}
