const escaped = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const writeSitemap = (
  addresses: readonly string[],
) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map((address) => `  <url><loc>${escaped(address)}</loc></url>`).join('\n')}
</urlset>
`;

/** Personal pages say themselves that they are private. Crawlers must read them to see that. */
export const writeRobots = (site: string | null) =>
  `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`;

export interface ListedComponent {
  name: string;
  title: string;
  description: string;
  topic: string;
}

interface Overview {
  site: string | null;
  siteName: string;
  packageName: string;
  components: readonly ListedComponent[];
}

const AGENTS = 'For AI agent apps';
/** What we are known for comes first. The rest keeps the order of the website. */
function byTopic(components: readonly ListedComponent[]) {
  const groups = new Map<string, ListedComponent[]>([[AGENTS, []]]);
  for (const one of components) {
    const topic = one.name.startsWith('agent-') ? AGENTS : one.topic;
    groups.set(topic, [...(groups.get(topic) ?? []), one]);
  }
  return [...groups].filter(([, list]) => list.length > 0);
}

/** A map of the library for AI tools, as https://llmstxt.org describes it. */
export function writeOverview({ site, siteName, packageName, components }: Overview): string {
  const link = (name: string) => `${site ?? ''}/components/${name}.md`;
  const groups = byTopic(components).map(
    ([topic, list]) =>
      `## ${topic}\n\n${list
        .map(({ name, title, description }) => `- [${title}](${link(name)}): ${description}`)
        .join('\n')}`,
  );
  return `# ${siteName}

> ${components.length} React components with their loading, empty, error and success states built in. Strongest for apps where AI agents work and people watch, approve or correct them. Styled with Tailwind CSS 4. The source is copied into your project, so you own it.

- Add a component: \`npx ${packageName} add <name>\`. The name is the last part of each link below, without \`.md\`.
- Find one by a word: \`npx ${packageName} list <word>\`
- Let an agent search, read and add components by itself: \`npx ${packageName} mcp\` starts an MCP server over stdio.
- It also works in Next.js, Vue, Svelte, Angular, Laravel and plain pages. The command sees what a project uses.
- Each link opens one component as Markdown: how to install and use it, its props and its files.

${groups.join('\n\n')}
`;
}
