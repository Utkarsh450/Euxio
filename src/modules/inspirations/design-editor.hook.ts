import { useState, type SubmitEvent } from 'react';
import { ResponseError } from '@/modules/account';
import { addressOf, isWebsite } from '@/shared/lib/address';
import { changeDesign, deleteDesign } from './inspirations.api';
import { useInspirationsStore } from './inspirations.store';
import type { CommunityDesign } from './inspirations.types';

export const limits = { title: 60, by: 60, idea: 160 } as const;
const fields = ['title', 'by', 'byUrl', 'url', 'idea'] as const;
type Field = (typeof fields)[number];
type Draft = Record<Field, string>;

const isWrong = (address: string) => address.trim() !== '' && !isWebsite(addressOf(address));

/** What can be fixed before anything is sent. The server checks all of it again. */
export function checkDraft(draft: Draft): Partial<Draft> {
  const [title, by, idea] = [draft.title.trim(), draft.by.trim(), draft.idea.trim()];
  // In the order of the form, because the first one gets the focus.
  return {
    ...(title.length < 2 && { title: `Use 2 to ${limits.title} characters.` }),
    ...(by === '' && { by: 'Say who made it.' }),
    ...(isWrong(draft.byUrl) && { byUrl: 'Use a link like x.com/theirname, or leave it empty.' }),
    ...(isWrong(draft.url) && { url: 'Use a public address, or leave it empty.' }),
    ...(idea !== '' && idea.length < 10 && { idea: 'Use at least 10 characters, or none.' }),
  };
}

function messageFor(error: unknown): string {
  const code = error instanceof ResponseError ? error.code : null;
  if (code === 'already_here') return 'Another design has this address already.';
  if (code === 'no_such_design') return 'This design is no longer here. Reload the page.';
  if (code === 'login_needed') return 'Your login has ended. Log in again, then try once more.';
  return 'That didn’t work. Nothing has changed, so please try again.';
}

/** Changes or deletes one design, and shows the result on the page at once. */
export function useDesignEditor(design: CommunityDesign, onDone: () => void) {
  const [draft, setDraft] = useState<Draft>({
    title: design.title,
    by: design.by,
    byUrl: design.byUrl ?? '',
    url: design.url ?? '',
    idea: design.idea ?? '',
  });
  const [problems, setProblems] = useState<Partial<Draft>>({});
  const [step, setStep] = useState<'writing' | 'saving' | 'asking' | 'deleting'>('writing');
  const [failure, setFailure] = useState('');

  function change(field: Field, value: string) {
    setDraft((now) => ({ ...now, [field]: value }));
    setProblems(({ [field]: _gone, ...others }) => others);
  }

  async function run(work: () => Promise<CommunityDesign | null>, back: 'writing' | 'asking') {
    setFailure('');
    try {
      useInspirationsStore.getState().showChange(design.slug, await work());
      onDone();
    } catch (error) {
      setFailure(messageFor(error));
      setStep(back);
    }
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== 'writing') return;
    const found = checkDraft(draft);
    setProblems(found);
    const first = fields.find((field) => found[field]);
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const next = {
      title: draft.title.trim(),
      by: draft.by.trim(),
      byUrl: addressOf(draft.byUrl) || null,
      url: addressOf(draft.url) || null,
      idea: draft.idea.trim() || null,
    };
    setStep('saving');
    await run(async () => {
      await changeDesign(design.slug, next);
      return { ...design, ...next };
    }, 'writing');
  }

  async function remove() {
    setStep('deleting');
    await run(async () => {
      await deleteDesign(design.slug);
      return null;
    }, 'asking');
  }

  return {
    draft,
    problems,
    step,
    failure,
    change,
    submit,
    remove,
    ask: () => setStep('asking'),
    keep: () => setStep('writing'),
  };
}
