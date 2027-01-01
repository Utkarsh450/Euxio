import { useEffect, useRef, useState } from 'react';
import { fakeRequest } from '@/registry/demo-kit';
import { starts, type StartName } from './agent-composer.demo.data';
import type { ComposerAttachment, ComposerMessage } from './agent-composer.types';

interface Bubble {
  id: number;
  from: 'you' | 'agent';
  text: string;
}

interface Chat {
  value: string;
  attachments: readonly ComposerAttachment[];
  bubbles: readonly Bubble[];
  status?: 'running' | 'failed' | undefined;
}

const fresh = (name: StartName): Chat => ({
  value: starts[name].value,
  attachments: starts[name].attachments,
  bubbles: [
    { id: -1, from: 'you', text: 'Build a pricing page for our three plans.' },
    { id: 0, from: 'agent', text: 'The pricing page is ready. What should I do next?' },
  ],
});

/** A conversation without a server. With `fails`, the first try of everything gets lost. */
export function useChat(name: StartName, fails: boolean) {
  const [chat, setChat] = useState(() => fresh(name));
  const next = useRef(1);
  const request = useRef<AbortController>(null);
  const uploads = chat.attachments.some(({ status }) => status === 'running');

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!uploads) return undefined;
    const timer = setInterval(
      () =>
        setChat((now) => ({
          ...now,
          attachments: now.attachments.map((file) => {
            if (file.status !== 'running') return file;
            const progress = (file.progress ?? 0) + 0.12;
            if (fails && !file.id.endsWith('again') && progress > 0.6)
              return { ...file, status: 'failed', error: 'Connection lost' };
            return progress < 1 ? { ...file, progress } : { ...file, status: 'done' };
          }),
        })),
      160,
    );
    return () => clearInterval(timer);
  }, [uploads, fails]);

  async function send({ text }: ComposerMessage) {
    const current = new AbortController();
    request.current = current;
    const { value, attachments, status } = chat;
    const id = next.current;
    next.current += 2;
    const files = attachments.length > 0 ? `${attachments.length} files` : '';
    setChat((now) => ({
      value: '',
      attachments: [],
      status: 'running',
      bubbles: [...now.bubbles, { id, from: 'you', text: text || files }],
    }));
    try {
      await fakeRequest(current.signal, 900);
      if (fails && status !== 'failed') {
        // Everything comes back, and what was written in the meantime stays.
        setChat((now) => ({
          value: [value, now.value].filter(Boolean).join('\n'),
          attachments: [...attachments, ...now.attachments],
          status: 'failed',
          bubbles: now.bubbles.filter((bubble) => bubble.id !== id),
        }));
        return;
      }
      await fakeRequest(current.signal, 1800);
    } catch {
      return;
    }
    setChat(({ status: _status, ...now }) => ({
      ...now,
      bubbles: [...now.bubbles, { id: id + 1, from: 'agent', text: 'Done. Have a look.' }],
    }));
  }

  return {
    chat,
    send: (message: ComposerMessage) => void send(message),
    stop: () => {
      request.current?.abort();
      setChat(({ status: _status, ...now }) => ({
        ...now,
        bubbles: [...now.bubbles, { id: next.current, from: 'agent', text: 'Stopped.' }],
      }));
      next.current += 1;
    },
    write: (value: string) => setChat((now) => ({ ...now, value })),
    attach: (files: readonly File[]) => {
      const added = files.map(({ name: title, size }): ComposerAttachment => {
        next.current += 1;
        return { id: `${next.current}`, name: title, size, status: 'running', progress: 0 };
      });
      setChat((now) => ({ ...now, attachments: [...now.attachments, ...added] }));
    },
    remove: (id: string) =>
      setChat((now) => ({ ...now, attachments: now.attachments.filter((one) => one.id !== id) })),
    retry: (id: string) =>
      setChat((now) => ({
        ...now,
        attachments: now.attachments.map((one) =>
          one.id === id ? { ...one, id: `${id} again`, status: 'running', progress: 0 } : one,
        ),
      })),
    restart: (start: StartName) => {
      request.current?.abort();
      setChat(fresh(start));
    },
  };
}
