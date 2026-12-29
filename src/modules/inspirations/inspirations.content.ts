/**
 * The sites that shaped this library, and the idea we took from each.
 * `made` lists the components here that started from it.
 */
export const inspirationGroups = [
  {
    title: 'Component libraries',
    sites: [
      {
        slug: 'aceternity-ui',
        name: 'Aceternity UI',
        url: 'https://ui.aceternity.com',
        idea: 'Small, memorable movements',
        made: [
          'decoding-text',
          'word-flip',
          'tilt-card',
          'dock',
          'glow-border',
          'marquee',
          'expandable-list',
          'vanishing-input',
        ],
      },
      {
        slug: 'react-bits',
        name: 'React Bits',
        art: 'peak',
        url: 'https://reactbits.dev',
        idea: 'Pixel snow and the dot grid',
      },
      {
        slug: 'bencho',
        name: 'Bencho',
        url: 'https://bencho.dev',
        idea: 'Blocks that carry a whole task',
        made: ['huddle', 'voice-note'],
      },
      {
        slug: 'boardui',
        name: 'BoardUI',
        url: 'https://www.boardui.com',
        idea: 'Drawings on a headline',
        made: [
          'color-wheel',
          'context-menu',
          'activity-rings',
          'sankey-chart',
          'question-cards',
          'weather-card',
        ],
      },
      {
        slug: 'affect-ui',
        name: 'Affect UI',
        art: 'bloom',
        url: 'https://affectui.com',
        idea: 'Cards that play by themselves',
      },
      {
        slug: '21st-dev',
        name: '21st.dev',
        url: 'https://21st.dev',
        idea: 'Playful parts, and prompts for agents',
        made: ['liquid-tabs', 'delete-button', 'paper-plane'],
      },
      {
        slug: 'cue',
        name: 'Cue',
        url: 'https://www.cuedesign.space',
        idea: 'Trying things right in the page',
        made: [
          'like-button',
          'star-rating',
          'music-card',
          'share-drops',
          'notification-pile',
          'event-calendar',
          'cohort-chart',
        ],
      },
      {
        slug: 'horizonx',
        name: 'HorizonX',
        art: 'dunes',
        url: 'https://horizonx.so',
        idea: 'Textures and shaders',
      },
    ],
  },
  {
    title: 'Design systems',
    sites: [
      {
        slug: 'atlassian-design',
        name: 'Atlassian Design',
        url: 'https://atlassian.design',
        idea: 'Clear states and guidance',
        made: [
          'progress-tracker',
          'date-picker',
          'task-board',
          'tree-table',
          'feature-tour',
          'toggle',
          'elastic-slider',
          'avatar-group',
          'reorder-list',
        ],
      },
      {
        slug: 'shadcn-ui',
        name: 'shadcn/ui',
        url: 'https://ui.shadcn.com',
        idea: 'Code you own, and the installer we build on',
        made: [
          'cover-flow',
          'tag-picker',
          'command-menu',
          'area-chart',
          'data-table',
          'agent-trace',
        ],
      },
    ],
  },
  {
    title: 'Motion and galleries',
    sites: [
      {
        slug: 'transitions-dev',
        name: 'Transitions.dev',
        art: 'ink',
        url: 'https://transitions.dev',
        idea: 'Motion with one scale',
      },
      {
        slug: 'libraries-dev',
        name: 'Libraries.dev',
        art: 'flower',
        url: 'https://libraries.dev',
        idea: 'Effects ready for agents',
      },
      {
        slug: 'inspora',
        name: 'Inspora',
        art: 'dunes',
        url: 'https://www.inspora.design',
        idea: 'A curated archive of design',
      },
    ],
  },
] as const satisfies readonly InspirationGroup[];

interface InspirationGroup {
  title: string;
  sites: readonly InspirationSite[];
}

export interface InspirationSite {
  /** The same as in the database of our server, which counts its views and likes. */
  slug: string;
  name: string;
  url: string;
  idea: string;
  made?: readonly string[];
  /** A picture of ours, for sites that nothing here started from. */
  art?: 'peak' | 'bloom' | 'dunes' | 'ink' | 'flower';
}

export const teamSites: readonly InspirationSite[] = inspirationGroups.flatMap(({ sites }) => [
  ...sites,
]);
