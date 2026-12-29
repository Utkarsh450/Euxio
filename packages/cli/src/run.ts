import { parseArgs } from 'node:util';
import { add } from './add.command.ts';
import { frameworks, readFramework } from './framework.ts';
import { list } from './list.command.ts';
import { Problem } from './problem.ts';

interface Surroundings {
  folder: string;
  /** The name people typed to get here, for the help text. */
  command: string;
  version: string;
  say: (line: string) => void;
}

const helpFor = (command: string) => `Usage
  npx ${command} add <name...>    Add components to your project
  npx ${command} add --all        Add every component
  npx ${command} list [word]      Show the components
  npx ${command} mcp              Let a coding agent do this, over MCP

Options
  --framework <name>  ${frameworks.join(', ')}. Found out by itself when left out
  --path <folder>     Use another components folder
  --overwrite         Replace files you changed
  --no-install        Leave the packages to you
  --dry-run           Only say what would happen
  --version, --help`;

function readArguments(words: readonly string[]) {
  try {
    return parseArgs({
      args: [...words],
      allowPositionals: true,
      options: {
        all: { type: 'boolean', default: false },
        overwrite: { type: 'boolean', default: false },
        'dry-run': { type: 'boolean', default: false },
        'no-install': { type: 'boolean', default: false },
        framework: { type: 'string' },
        path: { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
        version: { type: 'boolean', short: 'v', default: false },
      },
    });
  } catch (error) {
    throw new Problem(error instanceof Error ? error.message : String(error), 'Try --help.');
  }
}

export async function run(
  words: readonly string[],
  { folder, command, version, say }: Surroundings,
) {
  const { values, positionals } = readArguments(words);
  const [task, ...names] = positionals;
  if (values.version) say(version);
  else if (values.help || task === undefined) say(helpFor(command));
  else if (task === 'list') await list(names[0], say);
  else if (task === 'mcp') {
    // Only agents need this part, so nobody else waits for it.
    const { serve } = await import('./mcp/index.ts');
    serve({ command, version });
  } else if (task === 'add') {
    await add({
      folder,
      names,
      say,
      all: values.all,
      overwrite: values.overwrite,
      dryRun: values['dry-run'],
      install: !values['no-install'],
      ...(values.framework !== undefined && { framework: readFramework(values.framework) }),
      ...(values.path !== undefined && { componentsPath: values.path }),
    });
  } else throw new Problem(`There is no "${task}" here.`, 'Try --help.');
}
