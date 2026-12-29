export interface LibraryFile {
  /** Inside the components folder, for example `dock/index.ts`. */
  target: string;
  content: string;
}

export interface LibraryItem {
  name: string;
  /** The components it exports, for example `Dock`. */
  components: readonly string[];
  /** With the version we tested, for example `motion@^15.0.3`. */
  dependencies: readonly string[];
  files: readonly LibraryFile[];
  /** The line people write to use it. */
  usage: string;
}

export interface LibraryEntry {
  name: string;
  title: string;
  description: string;
  /** Other words people may search for. */
  keywords: string;
}
