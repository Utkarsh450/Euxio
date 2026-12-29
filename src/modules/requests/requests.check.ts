import type { Draft, Problems } from './requests.types';

export const limits = { title: 60, maker: 60 } as const;

/** People rarely write the start of an address, so we add it. */
export function addressOf(text: string): string {
  const address = text.trim();
  return address === '' || /^[a-z][a-z0-9+.-]*:/i.test(address) ? address : `https://${address}`;
}

export const isWebsite = (text: string) =>
  URL.canParse(text) &&
  new URL(text).protocol === 'https:' &&
  /\.[a-z][a-z0-9-]+$/.test(new URL(text).hostname);

/** What people can fix before anything is sent. The server checks all of it again. */
export function check(draft: Draft, hasPicture: boolean): Problems {
  const [name, maker] = [draft.title.trim(), draft.maker.trim()];
  const profile = addressOf(draft.makerUrl);
  // In the order of the form, because the first one gets the focus.
  return {
    ...(!hasPicture && { picture: 'Add a picture or a video of the design.' }),
    ...((name.length < 2 || name.length > limits.title) && {
      title: `Use 2 to ${limits.title} characters.`,
    }),
    ...((maker.length === 0 || maker.length > limits.maker) && {
      maker: 'Say who made it.',
    }),
    ...(profile !== '' &&
      !isWebsite(profile) && { makerUrl: 'Use a link like x.com/yourname, or leave it empty.' }),
    ...(!draft.mayShow && { mayShow: 'We can only show designs you may share.' }),
  };
}

const messages: Readonly<Record<string, string>> = {
  too_many_requests_waiting:
    'Three of your requests are waiting. Send more once we looked at them.',
  too_many_requests: 'That was a lot at once. Wait a minute and try again.',
  invalid_request: 'Something here can’t be used. Check the file, the name and the link.',
  login_needed: 'Your login has ended. Log in again, and nothing you wrote is lost.',
};
export const messageFor = (code: string | null) =>
  messages[code ?? ''] ?? 'That didn’t work. Your text is still here, so please try again.';
