import { demoSettingStyles as setting } from './demo-stage.styles';

interface SettingLabelProps {
  children: string;
  note?: string | undefined;
  noteId?: string | undefined;
}

/** The name of a setting. A note says when a change shows, if it does not show right away. */
export function SettingLabel({ children, note, noteId }: SettingLabelProps) {
  if (!note) return <span className={setting.label}>{children}</span>;
  return (
    <span className={setting.noted}>
      <span>{children}</span>
      {/* Read as a description of the control, so it stays out of its name. */}
      <span aria-hidden id={noteId} className={setting.note}>
        {note}
      </span>
    </span>
  );
}
