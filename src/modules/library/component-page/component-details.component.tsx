import { componentPageStyles as styles } from './component-page.styles';
import type { ComponentSource } from './component-page.types';

const bytes = new TextEncoder();
const kilobytes = (files: ComponentSource['files']) =>
  files.reduce((sum, { content }) => sum + bytes.encode(content).length, 0) / 1024;

/** What lands in a project, counted from the install file itself. */
export function ComponentDetails({
  version,
  packages,
  files,
}: Pick<ComponentSource, 'version' | 'packages' | 'files'>) {
  const facts = [
    { name: 'Version', value: version },
    { name: 'Files', value: files.length },
    { name: 'Source', value: `${kilobytes(files).toFixed(1)} KB` },
    { name: 'Packages', value: packages.length > 0 ? packages.join(', ') : 'None' },
  ];
  return (
    <dl className={styles.facts}>
      {facts.map(({ name, value }) => (
        <div key={name} className={styles.fact}>
          <dt className={styles.factName}>{name}</dt>
          <dd className={styles.factValue}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
