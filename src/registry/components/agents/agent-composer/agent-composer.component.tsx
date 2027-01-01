import { ArrowUp, AtSign, CircleAlert, Paperclip, Square, Upload } from 'lucide-react';
import { useId, useImperativeHandle, useRef } from 'react';
import { AgentStatusMark } from '@/registry/core/agent-status';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { useFiles } from './agent-composer.drop';
import { Field } from './agent-composer.field';
import { Files } from './agent-composer.files';
import { useMentions } from './agent-composer.hook';
import { announce, obstacle } from './agent-composer.logic';
import { MentionMenu } from './agent-composer.menu';
import { agentComposerStyles as styles } from './agent-composer.styles';
import type { AgentComposerProps } from './agent-composer.types';

const none: NonNullable<AgentComposerProps['attachments']> = [];

/** Where people write to an agent. Enter sends, Shift and Enter starts a new line. */
export function AgentComposer({
  label,
  value,
  onValueChange,
  onSend,
  status,
  onStop,
  error,
  attachments = none,
  onAttach,
  onRemoveAttachment,
  onRetryAttachment,
  accept,
  mentions,
  onMentionSearch,
  placeholder,
  maxLength,
  disabled = false,
  className,
  ref,
  ...props
}: AgentComposerProps) {
  const root = useRef<HTMLFormElement>(null);
  useImperativeHandle<HTMLFormElement | null, HTMLFormElement | null>(ref, () => root.current);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const id = useId();
  const mention = useMentions(field, { value, mentions, onMentionSearch });
  const { over, refused, forget, take, dropProps } = useFiles(
    disabled ? undefined : onAttach,
    accept,
  );

  const running = status === 'running';
  const stops = running && onStop !== undefined;
  const why = obstacle(value, attachments, maxLength);
  const empty = value.trim() === '' && attachments.length === 0;
  const waits = running || disabled || empty || why !== undefined;
  const chosen = mention.matches[mention.index];
  const problem = refused ?? (status === 'failed' ? (error ?? 'Not sent.') : undefined);
  const left = maxLength === undefined ? undefined : maxLength - value.length;
  // Only when it starts to matter.
  const count =
    left !== undefined && maxLength && left < maxLength * 0.2 ? `${left} left` : undefined;

  function send() {
    if (waits) return;
    forget();
    onSend({
      text: value.trim(),
      mentions: [...new Set(mention.found.map((one) => one.id))],
      attachments: attachments.map((file) => file.id),
    });
  }

  return (
    <form
      {...props}
      {...dropProps}
      ref={root}
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className={cn(styles.root, className)}
    >
      <MentionMenu
        id={`${id}-mentions`}
        matches={disabled ? [] : mention.matches}
        index={mention.index}
        onPick={mention.pick}
        onIndexChange={mention.setIndex}
      />
      <Files
        attachments={attachments}
        disabled={disabled}
        onRemove={onRemoveAttachment}
        onRetry={onRetryAttachment}
        onLeave={() => field.current?.focus({ preventScroll: true })}
      />
      <Field
        ref={field}
        value={value}
        found={mention.found}
        aria-label={label}
        aria-autocomplete={mentions && 'list'}
        aria-controls={chosen && `${id}-mentions`}
        aria-activedescendant={chosen && `${id}-mentions-${chosen.id}`}
        placeholder={placeholder}
        disabled={disabled}
        enterKeyHint="send"
        onChange={(event) => {
          onValueChange(event.target.value);
          mention.track(event.target);
        }}
        onSelect={(event) => mention.track(event.currentTarget)}
        onBlur={mention.leave}
        onKeyDown={(event) => {
          // Enter also ends a word in Japanese or Chinese.
          if (event.nativeEvent.isComposing || mention.onKey(event)) return;
          if (event.key !== 'Enter' || event.shiftKey) return;
          event.preventDefault();
          send();
        }}
      />
      {problem && (
        <p className={styles.error}>
          <CircleAlert aria-hidden />
          <span className={styles.errorText}>{problem}</span>
        </p>
      )}
      <div className={styles.bottom}>
        {onAttach && (
          <>
            <button
              type="button"
              aria-label="Add files"
              disabled={disabled}
              onClick={() => picker.current?.click()}
              className={styles.tool}
            >
              <Paperclip aria-hidden />
            </button>
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              accept={accept}
              onChange={(event) => {
                take(event.target.files ?? []);
                // So the same file can be chosen again.
                event.target.value = '';
                field.current?.focus({ preventScroll: true });
              }}
            />
          </>
        )}
        {mentions && (
          <button
            type="button"
            aria-label="Mention"
            disabled={disabled}
            onClick={mention.start}
            className={styles.tool}
          >
            <AtSign aria-hidden />
          </button>
        )}
        {running ? (
          <AgentStatusMark status="running" className="mr-1.5 ml-auto" />
        ) : (
          <span className={cn(styles.note, why && !why.startsWith('Adding') && styles.noteLoud)}>
            {why ?? count ?? (!empty && <span className={styles.hint}>Enter to send</span>)}
          </span>
        )}
        {/* One button, so the focus stays on it when it changes. */}
        <button
          type={stops ? 'button' : 'submit'}
          aria-label={stops ? 'Stop' : 'Send'}
          aria-disabled={stops ? disabled : waits}
          onClick={(event) => {
            // The second click of a double click on Send is not meant to stop.
            if (stops && !disabled && event.detail < 2) onStop();
          }}
          className={styles.send}
        >
          <TextSwap id={stops ? 'stop' : 'send'} className={styles.sendIcon}>
            {stops ? (
              <Square aria-hidden className="size-3 fill-current" />
            ) : (
              <ArrowUp aria-hidden className="size-4" />
            )}
          </TextSwap>
        </button>
      </div>
      {over && (
        <div className={styles.drop}>
          <Upload aria-hidden />
          Drop to add
        </div>
      )}
      <output className="sr-only">{refused ?? announce({ status, error, attachments })}</output>
      <output className="sr-only">
        {chosen && `${mention.matches.length} to mention. Use the up and down arrow keys.`}
      </output>
    </form>
  );
}
