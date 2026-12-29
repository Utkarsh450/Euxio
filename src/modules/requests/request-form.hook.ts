import { useRef, useState, type SubmitEvent } from 'react';
import { ResponseError, useAccountName, useIsLoggedIn, useOpenLogin } from '@/modules/account';
import { sendRequest } from './requests.api';
import { check, limits, messageFor } from './requests.check';
import { PictureError, preparePicture } from './requests.picture';
import { isVideoFile, prepareVideo } from './requests.video';
import type { Draft, Field, Problems, ReadyPicture } from './requests.types';

/** Without a maker of their own, people get the name of their account. */
type Written = Omit<Draft, 'maker'> & { maker: string | null };
const empty: Written = {
  title: '',
  maker: null,
  makerUrl: '',
  mayShow: false,
};

/** The form keeps what people wrote through a login and through every failure. */
export function useRequestForm() {
  const form = useRef<HTMLFormElement>(null);
  const [written, setWritten] = useState(empty);
  const accountName = useAccountName();
  const draft: Draft = { ...written, maker: written.maker ?? accountName.slice(0, limits.maker) };
  const [picture, setPicture] = useState<ReadyPicture | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  const [step, setStep] = useState<'writing' | 'preparing' | 'sending' | 'sent'>('writing');
  const [failure, setFailure] = useState('');
  const isLoggedIn = useIsLoggedIn();
  const openLogin = useOpenLogin();
  /** Only the last chosen file counts. */
  const turn = useRef(0);

  const clear = (field: Field) => setProblems(({ [field]: _gone, ...others }) => others);

  function change<Name extends keyof Draft>(name: Name, value: Draft[Name]) {
    setWritten((now) => ({ ...now, [name]: value }));
    clear(name);
    setStep((now) => (now === 'sent' ? 'writing' : now));
  }

  async function choose(file: File | undefined) {
    if (!file) return;
    turn.current += 1;
    const mine = turn.current;
    setStep('preparing');
    clear('picture');
    try {
      const ready = await (isVideoFile(file) ? prepareVideo(file) : preparePicture(file));
      if (mine === turn.current) setPicture(ready);
    } catch (error) {
      if (mine !== turn.current) return;
      setPicture(null);
      const text = error instanceof PictureError ? error.message : 'This file can’t be read.';
      setProblems((now) => ({ ...now, picture: text }));
    }
    if (mine === turn.current) setStep('writing');
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 'sending' || step === 'preparing') return;
    const found = check(draft, picture !== null);
    setProblems(found);
    setFailure('');
    const [first] = Object.keys(found);
    if (first || !picture) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    setStep('sending');
    try {
      await sendRequest(draft, picture);
      setWritten({ ...empty, maker: draft.maker, makerUrl: draft.makerUrl });
      setPicture(null);
      setStep('sent');
    } catch (error) {
      setFailure(messageFor(error instanceof ResponseError ? error.code : null));
      setStep('writing');
    }
  }

  return { form, draft, picture, problems, step, failure, isLoggedIn, change, choose, submit };
}
