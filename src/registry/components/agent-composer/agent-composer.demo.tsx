import { useState } from 'react';
import { ChatBubble, ChoiceSetting, DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentComposer } from './agent-composer.component';
import { starts, type StartName } from './agent-composer.demo.data';
import { useChat } from './agent-composer.demo.hook';
import { agentComposerMeta } from './agent-composer.meta';

const names = [
  { value: 'draft', label: 'Draft' },
  { value: 'empty', label: 'Empty' },
  { value: 'long', label: 'Long' },
] as const;

export function AgentComposerDemo() {
  const [name, setName] = useState<StartName>('draft');
  const [fails, setFails] = useState(false);
  const { chat, send, stop, write, attach, remove, retry, restart } = useChat(name, fails);

  return (
    <DemoStage
      soft
      opensOver
      name={agentComposerMeta.name}
      settings={
        <>
          <ChoiceSetting
            label="Message"
            options={names}
            value={name}
            onChange={(next) => {
              setName(next);
              restart(next);
            }}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="flex h-full w-full max-w-lg flex-col gap-3 @max-2xl:pt-12 @2xl:pb-14">
        <div className="flex min-h-0 grow flex-col justify-end gap-3 overflow-hidden px-1">
          {chat.bubbles.slice(-4).map(({ id, from, text }) =>
            from === 'you' ? (
              <ChatBubble key={id}>{text}</ChatBubble>
            ) : (
              <p key={id} className="text-[0.8125rem] leading-5">
                {text}
              </p>
            ),
          )}
        </div>
        <AgentComposer
          key={name}
          label="Message to the agents"
          placeholder="Ask for a change, or type @ to mention"
          value={chat.value}
          onValueChange={write}
          onSend={send}
          status={chat.status}
          onStop={stop}
          error="No connection. Your message is still here."
          attachments={chat.attachments}
          onAttach={attach}
          onRemoveAttachment={remove}
          onRetryAttachment={retry}
          mentions={starts[name].mentions}
          maxLength={2000}
          className="max-w-none shrink-0"
        />
      </div>
    </DemoStage>
  );
}
