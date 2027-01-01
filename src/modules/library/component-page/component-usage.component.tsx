import {
  FrameworkChoice,
  frameworkNote,
  frameworkUsage,
  useFrameworkStore,
} from '@/modules/library/frameworks';
import { CodeBlock } from '@/shared/ui/code-block';
import { ComponentCopy } from './component-copy.component';
import { componentPageStyles as styles } from './component-page.styles';
import type { ComponentSource } from './component-page.types';
import { ComponentPart } from './component-part.component';

/** How to write it in the framework people use. */
export function ComponentUsage({ slug, source }: { slug: string; source: ComponentSource }) {
  const framework = useFrameworkStore((state) => state.framework);
  const usage = frameworkUsage(slug, source, framework);
  const note = frameworkNote(framework);
  return (
    <ComponentPart
      title="Usage"
      bare
      actions={<ComponentCopy key={framework} name="usage" text={usage} />}
    >
      <FrameworkChoice />
      <CodeBlock key={framework} label="Example" code={usage} />
      {note && <p className={styles.frameworkNote}>{note}</p>}
    </ComponentPart>
  );
}
