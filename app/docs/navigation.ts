type NavigationItem = {
  name: string;
  href: string;
  description: string;
};

type NavigationGroup = {
  name: string;
  children: NavigationItem[];
};

/** The guides. The components, motion included, have their pages under `/components`. */
export const NAVIGATION: NavigationGroup[] = [
  {
    name: 'Getting Started',
    children: [
      {
        name: 'Introduction',
        href: '/docs',
        description: 'What ndekoui is and where to start',
      },
      {
        name: 'Installation',
        href: '/docs/installation',
        description: 'How to install ndekoui in your project',
      },
      {
        name: 'CLI',
        href: '/docs/cli',
        description: 'Find, preview, install and update items',
      },
      {
        name: 'MCP server',
        href: '/docs/mcp',
        description: 'Let an AI editor search and install for you',
      },
      {
        name: 'Skill for AI editors',
        href: '/docs/skills',
        description: 'Teach an AI editor how to use the items',
      },
    ],
  },
  {
    name: 'Guides',
    children: [
      {
        name: 'Theming',
        href: '/docs/theming',
        description: 'Change the colours and the corners',
      },
      {
        name: 'Dark mode',
        href: '/docs/dark-mode',
        description: 'Turn on the dark colours and add a switch',
      },
      {
        name: 'Typeset',
        href: '/docs/typeset',
        description: 'Give rendered Markdown the style of the theme',
      },
      {
        name: 'components.json',
        href: '/docs/components-json',
        description: 'What each setting changes for an item',
      },
      {
        name: 'Package imports',
        href: '/docs/package-imports',
        description: 'Install with # names instead of an alias',
      },
      {
        name: 'Monorepo',
        href: '/docs/monorepo',
        description: 'Share the primitives between several apps',
      },
    ],
  },
  {
    name: 'Registry',
    children: [
      {
        name: 'Overview',
        href: '/docs/registry',
        description: 'What @ndeko holds and how to name an item',
      },
      {
        name: 'Item format',
        href: '/docs/registry/item-format',
        description: 'The fields of an item, on a real one',
      },
      {
        name: 'Questions',
        href: '/docs/registry/faq',
        description: 'Installing, updating and changing items',
      },
    ],
  },
  {
    name: 'Project',
    children: [
      {
        name: 'Changelog',
        href: '/docs/changelog',
        description: 'What was added, changed and fixed',
      },
    ],
  },
];
