/** Keep these true: change an answer when the library changes. */
export const questions = [
  {
    question: 'What is this library?',
    answer:
      'A set of React components with their loading, success, error and empty states already built. You add the source to your project and own it from then on.',
  },
  {
    question: 'Do I need Tailwind or another UI library?',
    answer:
      'Your project needs Tailwind CSS 4. You need no other UI library, and anything else a component uses is installed with it. A plain HTML page needs neither.',
  },
  {
    question: 'Does it work without React?',
    answer:
      'Yes, in Vue, Svelte, Angular, plain JavaScript and HTML pages. The install command sees what you use. The components are written in React, so React is installed as a package and runs only inside them.',
  },
  {
    question: 'How do I install a component?',
    answer:
      'Press the copy button on its card, then run the command in your project. The files are placed in your components folder.',
  },
  {
    question: 'Does it work with Claude Code, Cursor or Codex?',
    answer:
      'Yes. Any coding agent that can use your terminal can run the same command. With our MCP server, it can also search the library and read how each component works.',
  },
  {
    question: 'Does it work in light and dark mode?',
    answer:
      'Yes. Components use the colors of your own theme, so they follow it. Movement is reduced for people who ask for that.',
  },
  {
    question: 'Do the components make sounds?',
    answer:
      'Some do, here on the site, after you click. In your project they stay silent until you call setSounds(true) from components/interaction-core/sound.',
  },
  {
    question: 'What does it cost?',
    answer: 'Nothing right now, and you don’t need an account.',
  },
  {
    question: 'Can I use it in client projects?',
    answer:
      'That’s the plan. We intend to release it under the MIT license, which allows commercial use. The license isn’t final until the code is public.',
  },
] as const;
