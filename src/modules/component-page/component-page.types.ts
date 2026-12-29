export interface PropInfo {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  text: string;
}

export interface SourceFile {
  /** Where it lands in a project, for example "components/dock/dock.styles.ts". */
  target: string;
  content: string;
}

export interface ComponentSource {
  version: string;
  /** What it needs besides React, without version numbers. */
  packages: readonly string[];
  importLine: string;
  props: readonly PropInfo[];
  files: readonly SourceFile[];
}

export type SourceState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready'; source: ComponentSource };
