export type InstallMethod = 'terminal' | 'claude' | 'cursor' | 'codex';
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';
export interface InstallOption {
  value: InstallMethod;
  label: string;
  /** The command, or the prompt for an agent. */
  text: string;
  /** Starts the agent with this prompt. */
  start?: string;
  /** Opens the agent with this prompt. */
  link?: string;
  results: readonly string[];
}

export type PaletteName = 'ember' | 'lagoon' | 'sunset' | 'graphite';
