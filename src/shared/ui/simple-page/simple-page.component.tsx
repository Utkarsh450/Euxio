import type { ReactNode } from 'react';

interface SimplePageProps {
  title: string;
  lead?: string;
  sections: readonly { title: string; text: string }[];
  /** Beside a side navigation, where the page has its own space around it. */
  compact?: boolean;
  children?: ReactNode;
}

/** A plain text page: a title, an optional lead and short sections. */
export function SimplePage({ title, lead, sections, compact = false, children }: SimplePageProps) {
  return (
    <article
      className={compact ? 'max-w-[692px] pb-10' : 'mx-auto max-w-[692px] px-gutter py-band'}
    >
      <h1 className="text-headline font-medium tracking-tight text-balance">{title}</h1>
      {lead && <p className="mt-4 text-lead text-pretty text-muted-foreground">{lead}</p>}
      {sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="text-[1.375rem] font-semibold tracking-tight">{section.title}</h2>
          <p className="mt-2 text-pretty text-muted-foreground">{section.text}</p>
        </section>
      ))}
      {children}
    </article>
  );
}
