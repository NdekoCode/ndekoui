import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'workspace-switcher-01',
    source: 'ndeko',
    title: 'Simple list',
    description: 'A few workspaces, one press each, with the open one marked.',
  },
  {
    name: 'workspace-switcher-02',
    source: 'ndeko',
    title: 'Search among many',
    description: 'Type a few letters to find a workspace in a long list.',
  },
  {
    name: 'workspace-switcher-03',
    source: 'ndeko',
    title: 'Organisations and projects',
    description:
      'Two panes, the organisation on the left and its projects on the right.',
  },
  {
    name: 'workspace-switcher-04',
    source: 'ndeko',
    title: 'Environment with guard',
    description:
      'Preview and staging open at once, production asks you to type its name.',
  },
  {
    name: 'workspace-switcher-05',
    source: 'ndeko',
    title: 'Create in place',
    description:
      'Name a new workspace inside the same panel, with the name checked.',
  },
  {
    name: 'workspace-switcher-06',
    source: 'ndeko',
    title: 'Pending invitations',
    description: 'Join or decline an invitation without leaving the list.',
  },
  {
    name: 'workspace-switcher-07',
    source: 'ndeko',
    title: 'Recent, then all',
    description: 'The last three workspaces first, and one press to go back.',
  },
  {
    name: 'workspace-switcher-08',
    source: 'ndeko',
    title: 'Breadcrumb of menus',
    description:
      'Organisation, project and branch in one line, each part a menu.',
  },
];
