import { Code, Eye } from 'lucide-react';
import { startTransition, useCallback, useState } from 'react';
import { Deals } from '@/modules/deals';
import { SaveButton } from '@/modules/saved';
import { SeasonCap, SeasonToggle } from '@/modules/seasons';
import { SoundSwitch } from '@/modules/sounds';
import { useKind, type ShowcaseItem } from '@/modules/showcase';
import { ComponentCode } from './component-code.component';
import { ComponentNext } from './component-next.component';
import { useStageLook } from './component-look.hook';
import { useComponentSource } from './component-page.hook';
import { componentPageStyles as styles } from './component-page.styles';
import { ComponentPart } from './component-part.component';
import { ComponentProps } from './component-props.component';
import { ComponentInstall } from '@/modules/install';
import { ComponentAlike, ComponentCustomize, ComponentFacts } from './component-about.component';
import { ComponentSteps } from './component-steps.component';
import { ComponentSourceGate } from './component-source-gate.component';
import { hints } from './component-page.hints';
import { ComponentStage } from './component-stage.component';

const views = [
  { value: 'preview', label: 'Preview', Icon: Eye },
  { value: 'code', label: 'Code', Icon: Code },
] as const;

/** One component: live and large, then its settings, how to add it, and its props. */
export function ComponentPage({ item }: { item: ShowcaseItem }) {
  const { slug, name, description } = item;
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [settings, setSettings] = useState<HTMLElement | null>(null);
  // The demo is on the page before its code has arrived. An urgent change would make React throw it
  // away and show a placeholder, so this one waits until the demo is ready.
  const placeSettings = useCallback((element: HTMLElement | null) => {
    startTransition(() => setSettings(element));
  }, []);
  const source = useComponentSource(slug);
  const { state, retry } = source;
  const kind = useKind();
  const control = useStageLook();

  return (
    <article className={styles.root}>
      <div className={styles.main}>
        <header className={styles.head}>
          <div className="min-w-0">
            <h1 className={styles.name}>{name}</h1>
            <p className={styles.description}>{description}.</p>
          </div>
          <div className={styles.actions}>
            <ComponentSteps slug={slug} kind={kind} />
            <SaveButton slug={slug} name={name} />
          </div>
        </header>

        <div className={styles.bar}>
          <fieldset aria-label="View" className={styles.views}>
            {views.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === view}
                onClick={() => setView(value)}
                className={styles.view}
              >
                <Icon aria-hidden className={styles.viewIcon} />
                {label}
              </button>
            ))}
          </fieldset>
          <div className="flex items-center gap-1">
            <SeasonToggle className={styles.seasonToggle} />
            <SoundSwitch />
          </div>
        </div>

        <div hidden={view !== 'preview'} className={styles.frame}>
          <section aria-label={`${name}, live`} className="h-full">
            <ComponentStage slug={slug} name={name} settings={settings} control={control} />
          </section>
          <SeasonCap />
        </div>
        {view === 'preview' && <p className={styles.hint}>{hints[slug]}</p>}
        <div className={styles.about}>
          <ComponentCustomize
            ref={placeSettings}
            hidden={view !== 'preview'}
            control={control}
            hasWidth={item.topic !== 'widgets'}
          />
          <ComponentPart title="Add it to your project" snow>
            <ComponentInstall
              slug={slug}
              name={name}
              className="rounded-none! border-none! bg-transparent! p-0!"
            />
          </ComponentPart>
          {view === 'code' && (
            <ComponentSourceGate state={state} onRetry={retry}>
              {(ready) => <ComponentCode slug={slug} source={ready} />}
            </ComponentSourceGate>
          )}
          {view === 'preview' && <ComponentFacts source={source} />}
          <ComponentPart title="Props" bare>
            <ComponentSourceGate state={state} onRetry={retry} quiet={view === 'code'}>
              {({ props }) => <ComponentProps props={props} />}
            </ComponentSourceGate>
          </ComponentPart>
          <ComponentAlike slug={slug} kind={kind} />
        </div>
        <ComponentNext slug={slug} kind={kind} />
      </div>
      <div className={styles.rail}>
        <Deals />
      </div>
    </article>
  );
}
