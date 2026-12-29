import { pageMeta } from '@/shared/lib/page-meta';
import { SimplePage } from '@/shared/ui/simple-page';

export const meta = () =>
  pageMeta({
    title: 'Agent kits',
    description:
      'Skills and prompts that teach a coding agent one job with these components. Planned.',
    path: '/agent-kits',
  });

const sections = [
  {
    title: 'What a kit will be',
    text: 'A skill or a set of prompts that teaches your coding agent one job, such as building a settings page with these components.',
  },
  {
    title: 'What works today',
    text: 'Each component already has a ready prompt for Claude Code, Cursor and Codex. Open one and choose your agent beside the terminal command.',
  },
];

export default function AgentKitsRoute() {
  return (
    <SimplePage
      compact
      title="Teach your agent good taste"
      lead="Agent kits are planned. There are none to download yet."
      sections={sections}
    />
  );
}
