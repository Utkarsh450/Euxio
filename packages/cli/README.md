# Our components, in your project

```bash
npx euxio-ui add dock
pnpm dlx euxio-ui add dock
yarn dlx euxio-ui add dock
bunx --bun euxio-ui add dock
```

One of these is enough: use the package manager of your project.

This puts the source of the component in your components folder, adds the packages it needs, and links one style sheet with neutral colors. Your own colors win. It needs Tailwind CSS 4, and it sees what your project is made with.

| Project                       | What you get                                                      |
| ----------------------------- | ----------------------------------------------------------------- |
| Next.js                       | The TypeScript source, ready for the app folder                   |
| Laravel                       | Plain JavaScript in `resources/js/components`, for Blade pages    |
| React                         | The TypeScript source                                             |
| Vue, Nuxt                     | The same source as plain JavaScript, and `dock/vue` to import     |
| Svelte, SvelteKit             | The same source as plain JavaScript, and `dock/svelte`, an action |
| Angular                       | The same source as plain JavaScript, and one directive            |
| Plain JavaScript              | The same source, and `mount(Dock, element, props)`                |
| A folder without package.json | Files that run in a page as they are, without Tailwind CSS        |

Outside React, the packages `react` and `react-dom` come along and run only inside our components. Give new values instead of changing a list in place. `TiltLayer` only rises inside a React card. A plain page has no Tailwind CSS, so give a component your own class for its size there.

| Command         | What it does                                |
| --------------- | ------------------------------------------- |
| `add <name...>` | Adds one or more components                 |
| `add --all`     | Adds every component                        |
| `list [word]`   | Shows the components, or those about a word |
| `mcp`           | Lets a coding agent do this                 |

| Option               | What it does                                                             |
| -------------------- | ------------------------------------------------------------------------ |
| `--framework <name>` | Chooses instead of looking: react, vue, svelte, angular, vanilla or page |
| `--path <folder>`    | Uses another components folder                                           |
| `--overwrite`        | Replaces files you changed                                               |
| `--no-install`       | Leaves the packages to you                                               |
| `--dry-run`          | Only says what would happen                                              |

## For your coding agent

`npx euxio-ui mcp` is an MCP server. Your agent can search the components, read how each one works, and add them to your project. For Claude Code:

```bash
claude mcp add euxio -- npx -y euxio-ui mcp
```

In Cursor, put this in `.cursor/mcp.json`. In VS Code, put it in `.mcp.json`:

```json
{
  "mcpServers": {
    "euxio": {
      "command": "npx",
      "args": ["-y", "euxio-ui", "mcp"]
    }
  }
}
```

For Codex:

```bash
codex mcp add euxio -- npx -y euxio-ui mcp
```

## Updates

Run `add` again to update a component. Files you changed stay as they are.

## License

MIT
