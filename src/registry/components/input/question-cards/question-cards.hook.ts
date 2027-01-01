import { useCallback, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { canOpen, isAnswered, optionForKey, pick } from './question-cards.logic';
import type { Answers, QuestionCardsProps } from './question-cards.types';
import { playSound } from '@/registry/core/sound';

type Options = Pick<QuestionCardsProps, 'questions' | 'onAnswer'>;

export function useQuestions({ questions, onAnswer }: Options) {
  const [answers, setAnswers] = useState<Answers>({});
  const [{ index, direction }, setPlace] = useState({ index: 0, direction: 1 });
  const { status, error, run, reset } = useAsyncAction();
  const question = questions[index];
  const isLast = index === questions.length - 1;
  const locked = status === 'pending' || status === 'success';

  function goTo(next: number) {
    if (locked || next === index || !questions[next] || !canOpen(next, answers, questions)) return;
    if (status === 'error') reset();
    setPlace({ index: next, direction: next > index ? 1 : -1 });
  }

  function choose(optionId: string) {
    if (locked || !question) return;
    if (status === 'error') reset();
    playSound('tick');
    setAnswers(pick(answers, question, optionId));
  }

  return {
    answers,
    index,
    direction,
    question,
    isLast,
    status,
    error,
    locked,
    ready: isAnswered(answers, question),
    choose,
    goTo,
    canOpen: (at: number) => canOpen(at, answers, questions),
    next: () => {
      if (locked || !isAnswered(answers, question)) return;
      if (isLast) {
        void run((signal) => onAnswer(answers, { signal })).then(({ ok }) => {
          if (ok) playSound('success');
        });
      } else goTo(index + 1);
    },
    /** True when the key was a number that chose something. */
    chooseByKey: (key: string) => {
      const optionId = optionForKey(key, question);
      if (optionId) choose(optionId);
      return optionId !== undefined;
    },
    restart: () => {
      reset();
      setAnswers({});
      setPlace({ index: 0, direction: -1 });
    },
  };
}

/** The height of an element, kept up to date. Undefined until it is known. */
export function useHeight() {
  const [height, setHeight] = useState<number>();
  const measure = useCallback((element: HTMLElement | null) => {
    if (!element) return undefined;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight || undefined));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { height, measure };
}
