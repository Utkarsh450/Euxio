/**
 * Where the website lives, without a slash at the end. Null until a real address is set, so nobody
 * tells Google about a page that does not exist.
 */
export function readSiteAddress(value: string | undefined): string | null {
  if (!value) return null;
  if (!URL.canParse(value))
    throw new Error('VITE_SITE_URL must be an address like https://name.com');
  return new URL(value).origin;
}
