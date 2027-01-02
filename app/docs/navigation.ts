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
    ],
  },
];
