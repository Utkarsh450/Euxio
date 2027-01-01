import { useState } from 'react';
import { FrameworkChoice, frameworkNote, useFrameworkStore } from '@/modules/library/frameworks';
import { ComponentInstall } from './component-install.component';
import { answers, folders } from './install-guide.content';
import { installGuideStyles as styles } from './install-guide.styles';
import { InstallCommands } from './install-commands.component';
import { InstallSetup } from './install-setup.component';
import { InstallUsage } from './install-usage.component';
import { ManagerChoice } from './manager-choice.component';

interface InstallGuideProps {
  components: readonly { slug: string; name: string }[];
}

/** From an empty project to a working component. Every step follows your choices. */
export function InstallGuide({ components }: InstallGuideProps) {
  const [slug, setSlug] = useState(components[0]?.slug ?? '');
  const framework = useFrameworkStore((state) => state.framework);
  const chosen = components.find((component) => component.slug === slug);
  const note = frameworkNote(framework);
  return (
    <article className={styles.root}>
      <h1 className={styles.title}>Installation</h1>
      <p className={styles.lead}>
        Three steps. Choose what you work with, and the code is yours after the second.
      </p>
      <div className={styles.choices}>
        <FrameworkChoice />
        {framework !== 'page' && <ManagerChoice />}
      </div>
      <ol className={styles.steps}>
        <li className={styles.step}>
          <h2 className={styles.stepTitle}>Set up your project</h2>
          <p className={styles.text}>You have one with Tailwind CSS 4? Go to the next step.</p>
          <InstallSetup framework={framework} />
        </li>
        <li className={styles.step}>
          <h2 className={styles.stepTitle}>Add a component</h2>
          <label className={styles.pick}>
            Component
            <select
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              className={styles.select}
            >
              {components.map((component) => (
                <option key={component.slug} value={component.slug}>
                  {component.name}
                </option>
              ))}
            </select>
          </label>
          {chosen && <ComponentInstall key={slug} slug={slug} name={chosen.name} />}
          <p className={styles.text}>
            Run it inside your project. The files land in{' '}
            <code className={styles.inline}>{folders[framework]}</code>.
          </p>
        </li>
        <li className={styles.step}>
          <h2 className={styles.stepTitle}>Use it</h2>
          {note && <p className={styles.text}>{note}</p>}
          <InstallUsage key={slug} slug={slug} framework={framework} />
        </li>
      </ol>
      <h2 className={styles.heading}>All commands</h2>
      <InstallCommands />
      <h2 className={styles.heading}>Good to know</h2>
      <dl className={styles.answers}>
        {answers.map(({ question, answer }) => (
          <div key={question}>
            <dt className={styles.question}>{question}</dt>
            <dd className={styles.answer}>{answer}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
