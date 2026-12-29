# Euxio

**UI for apps where AI agents work and people stay in control.** Approvals, plans, diffs, live steps and more than 140 other React components, each with its loading, empty, error and success states built in.

![An agent asks for approval, shows its plan, and reports to a fleet](docs/demo.gif)

## Add one to your project

```bash
npx euxio-ui add agent-approval
```

The source is copied into your components folder, so you own it and can change everything. It needs Tailwind CSS 4, and takes its colors from your theme. It also works in Next.js, Vue, Svelte, Angular, Laravel and plain pages: the command sees what your project uses.

## Or let your coding agent do it

```bash
claude mcp add euxio -- npx -y euxio-ui mcp
```

Then ask for what you need, for example "add a card where people approve what the agent wants to do". The [installer's README](packages/cli/README.md) has the setup for Cursor, Codex and VS Code.

## For AI agent apps

| Component         | What it does                                                                         |
| ----------------- | ------------------------------------------------------------------------------------ |
| `agent-approval`  | An agent asks before a risky step. Approve it, change it, or say no                  |
| `agent-plan`      | What an agent wants to do, step by step. Change it, approve it, then watch it happen |
| `agent-diff`      | What an agent changed in your files. Say yes or no to each one, or to all            |
| `agent-tool-call` | One tool an agent used, in one line. Open it to see what went in and what came out   |
| `agent-fleet`     | Many agents at once, with those that need you on top                                 |
| `agent-composer`  | Write to an agent, mention others, add files, and stop it while it works             |
| `agent-task`      | A task that unfolds into live steps, and branches off with every retry               |
| `agent-trace`     | Shows what an AI agent is doing, step by step, while it works                        |

`npx euxio-ui list` shows the rest: text effects, backgrounds, inputs, data, media and widgets.

## Every component

- works with a keyboard, a screen reader and touch
- follows light and dark mode, and moves less for people who ask for that
- is TypeScript with strict types, and has its own unit and integration tests

## Working on the library

`pnpm install`, then `pnpm dev`. Everything else is in [docs/development.md](docs/development.md).

## License

[MIT](LICENSE). The files in `src/shared/vendor` have [a license of their own](src/shared/vendor/react-bits/LICENSE.md), and are only for our website.
