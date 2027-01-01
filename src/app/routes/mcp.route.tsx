import { McpGuide } from '@/modules/library/install';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'MCP server for React components',
    description:
      'Let Claude Code, Cursor, Codex or VS Code search the component library, read each component and add it to your project.',
    path: '/mcp',
  });

export default function McpRoute() {
  return <McpGuide />;
}
