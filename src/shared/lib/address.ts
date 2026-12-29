/** People rarely write the start of an address, so we add it. */
export function addressOf(text: string): string {
  const address = text.trim();
  return address === '' || /^[a-z][a-z0-9+.-]*:/i.test(address) ? address : `https://${address}`;
}

/** A public website, as our server takes it. */
export const isWebsite = (text: string) =>
  URL.canParse(text) &&
  new URL(text).protocol === 'https:' &&
  /\.[a-z][a-z0-9-]+$/.test(new URL(text).hostname);
