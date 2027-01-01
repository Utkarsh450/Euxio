import { ChevronDown, FileCode2 } from 'lucide-react';
import { useState } from 'react';
import { CodeBlock } from '@/shared/ui/code-block';
import { ComponentCopy } from './component-copy.component';
import { shortName } from './component-page.source';
import { componentPageStyles as styles } from './component-page.styles';
import type { ComponentSource } from './component-page.types';
import { ComponentPart } from './component-part.component';
import { ComponentUsage } from './component-usage.component';

/** How to write it, and every file that the install command adds. */
export function ComponentCode({ slug, source }: { slug: string; source: ComponentSource }) {
  const { files } = source;
  const [target, setTarget] = useState(files[0]?.target);
  const open = files.find((file) => file.target === target);
  if (!open) return null;
  const name = shortName(slug, open.target);

  return (
    <>
      <ComponentUsage slug={slug} source={source} />
      <ComponentPart
        title="Code"
        bare
        actions={
          <>
            <label className={styles.file}>
              <FileCode2 aria-hidden className={styles.fileIcon} />
              <select
                aria-label="File"
                value={open.target}
                onChange={(event) => setTarget(event.target.value)}
                className={styles.fileSelect}
              >
                {files.map((file) => (
                  <option key={file.target} value={file.target}>
                    {shortName(slug, file.target)}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className={styles.fileArrow} />
            </label>
            <ComponentCopy key={name} name={name} text={open.content} />
          </>
        }
      >
        <CodeBlock key={open.target} label={name} code={open.content} />
      </ComponentPart>
    </>
  );
}
