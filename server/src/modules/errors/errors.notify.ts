const HOUR = 3_600_000;
/** A bad hour must not bury the chat. */
const MOST_AN_HOUR = 10;

export type Notify = (text: string) => Promise<void>;

interface NotifierOptions {
  send?: typeof fetch;
  now?: () => number;
}

/** Text from strangers must not be able to call a whole channel. */
function bodyFor(url: string, text: string) {
  const { hostname } = new URL(url);
  if (hostname === 'discord.com' || hostname.endsWith('.discord.com')) {
    return { content: text, allowed_mentions: { parse: [] } };
  }
  return {
    text: text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
  };
}

/** Writes to a Slack or Discord channel through its webhook. Without an address it does nothing. */
export function makeNotifier(
  url: string | null,
  { send = fetch, now = Date.now }: NotifierOptions = {},
): Notify {
  let sent: number[] = [];
  return async (text) => {
    if (!url) return;
    const time = now();
    sent = sent.filter((at) => at > time - HOUR);
    if (sent.length >= MOST_AN_HOUR) return;
    sent.push(time);
    const response = await send(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(bodyFor(url, text)),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`The webhook answered ${response.status}`);
  };
}
