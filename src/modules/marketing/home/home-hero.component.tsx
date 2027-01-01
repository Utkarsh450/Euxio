import { ArrowRight, SquareTerminal } from 'lucide-react';
import { Link } from 'react-router';
import { siteConfig } from '@/shared/config/site.config';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { HomeHeroBackground } from './home-hero-background.component';
import { homeHeroStyles as styles } from './home-hero.styles';
import { PillShine } from '@/shared/ui/pill-shine';

export function HomeHero() {
  return (
    <section className={styles.root}>
      <HomeHeroBackground />
      <h1 className={styles.title}>React components that feel alive.</h1>
      <p className={styles.lead}>
        Beautiful interactions with <strong className={styles.strong}>every state built in</strong>.
        Pick one, make it yours, or let <strong className={styles.strong}>your AI agent</strong> add
        it.
      </p>
      <ul aria-label="Works with these coding agents" className={styles.agents}>
        <li title="Claude Code" className={`${styles.agent} text-[#d97757]`}>
          <BrandIcon name="claude" className={styles.agentIcon} />
          <span className="sr-only">Claude Code</span>
        </li>
        <li title="Cursor" className={styles.agent}>
          <BrandIcon name="cursor" className={styles.agentIcon} />
          <span className="sr-only">Cursor</span>
        </li>
        <li title="Codex" className={`${styles.agent} text-link`}>
          <SquareTerminal aria-hidden className={styles.agentIcon} />
          <span className="sr-only">Codex</span>
        </li>
        <li title="GitHub Copilot" className={styles.agent}>
          <BrandIcon name="githubcopilot" className={styles.agentIcon} />
          <span className="sr-only">GitHub Copilot</span>
        </li>
      </ul>
      <div className={styles.actions}>
        <Link to="/components" className={styles.action}>
          <PillShine />
          Browse components
          <ArrowRight aria-hidden className={styles.actionArrow} />
        </Link>
        <a
          href={siteConfig.repository}
          target="_blank"
          rel="noreferrer"
          className={styles.githubButton}
        >
          <BrandIcon name="github" className={styles.agentIcon} />
          Star on GitHub
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </section>
  );
}
