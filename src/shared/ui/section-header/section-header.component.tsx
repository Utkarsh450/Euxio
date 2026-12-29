interface SectionHeaderProps {
  id: string;
  lines: readonly [string, string];
  text: string;
}

/** A two-line heading, with a short explanation beside it on wide screens. */
export function SectionHeader({ id, lines, text }: SectionHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start md:gap-12">
      <h2 id={id} className="text-section font-medium">
        {lines[0]}
        <br />
        {lines[1]}
      </h2>
      <p className="max-w-md text-body text-pretty text-muted-foreground md:pt-1.5">{text}</p>
    </div>
  );
}
