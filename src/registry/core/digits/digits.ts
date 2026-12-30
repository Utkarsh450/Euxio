/** Keeps only digits, so a pasted "123 456" or "123-456" works. */
export function toCode(text: string, length: number): string {
  return text.replaceAll(/\D/g, '').slice(0, length);
}
