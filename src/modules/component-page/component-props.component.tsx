import { componentPageStyles as styles } from './component-page.styles';
import type { ComponentSource } from './component-page.types';

/** Everything you can pass to it. */
export function ComponentProps({ props }: Pick<ComponentSource, 'props'>) {
  return (
    <div className={styles.props}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it */}
      <section tabIndex={0} aria-label="All props" className={styles.propsScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {['Prop', 'Type', 'Default', 'What it does'].map((title) => (
                <th key={title} scope="col" className={styles.headCell}>
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.map((prop) => (
              <tr key={prop.name}>
                <th scope="row" className={`${styles.cell} whitespace-nowrap`}>
                  <code className={styles.prop}>{prop.name}</code>
                  {prop.required && <span className={styles.required}>needed</span>}
                </th>
                <td className={`${styles.cell} w-[30%]`}>
                  <code className={styles.type}>{prop.type}</code>
                </td>
                <td className={styles.cell}>
                  {prop.default === null ? (
                    <span className="text-muted-foreground">None</span>
                  ) : (
                    <code className={styles.value}>{prop.default}</code>
                  )}
                </td>
                <td className={`${styles.cell} w-[34%] text-pretty`}>{prop.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
