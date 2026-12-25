import type { BlockManifest } from '@/registry/ndeko/blocks/types';

export const manifest: BlockManifest = [
  {
    name: 'app-shells-01',
    title: 'Sidebar and inset panel',
    description:
      'A workspace sidebar on the window colour with search, quick create and an account menu, and every page in one rounded panel beside it.',
    files: [
      'index.tsx',
      'app-sidebar.tsx',
      'sidebar-parts.tsx',
      'workspace-switcher.tsx',
      'search-palette.tsx',
      'quick-create-menu.tsx',
      'account-menu.tsx',
      'top-bar.tsx',
      'page-views.tsx',
      'data.ts',
    ],
    previewHeight: 720,
  },
  {
    name: 'app-shells-02',
    title: 'Icon rail sidebar',
    description:
      'The same shell with the sidebar folded into an icon rail that explains itself with tooltips and morphs back to full width.',
    files: [
      'index.tsx',
      'app-sidebar.tsx',
      'sidebar-parts.tsx',
      'workspace-switcher.tsx',
      'search-palette.tsx',
      'quick-create-menu.tsx',
      'account-menu.tsx',
      'top-bar.tsx',
      'page-views.tsx',
      'data.ts',
    ],
    previewHeight: 720,
  },
  {
    name: 'app-shells-03',
    title: 'Settings mode',
    description:
      'The sidebar switches to a settings rail with a way back to the app, beside a settings page of rows that save as you change them.',
    files: [
      'index.tsx',
      'app-sidebar.tsx',
      'sidebar-parts.tsx',
      'workspace-switcher.tsx',
      'search-palette.tsx',
      'quick-create-menu.tsx',
      'account-menu.tsx',
      'top-bar.tsx',
      'settings-kit.tsx',
      'settings-pages.tsx',
      'page-views.tsx',
      'data.ts',
    ],
    previewHeight: 760,
  },
  {
    name: 'app-shells-04',
    title: 'Rail with a second panel',
    description:
      'An icon rail picks the area and a second panel lists its views, with questions that move from one view to the next.',
    files: [
      'index.tsx',
      'area-rail.tsx',
      'data.ts',
      'glyphs.ts',
      'model.ts',
      'records.tsx',
    ],
    previewHeight: 860,
  },
  {
    name: 'app-shells-05',
    title: 'Inset page with command search',
    description:
      'A page set inside the sidebar tone, with a breadcrumb, back and forward, pinned pages and a command search.',
    files: [
      'index.tsx',
      'data.ts',
      'glyphs.ts',
      'model.ts',
      'navigation.tsx',
      'search.tsx',
      'shortcut.ts',
      'top-bar.tsx',
    ],
    previewHeight: 860,
  },
  {
    name: 'app-shells-06',
    title: 'Two sidebars with an inspector',
    description:
      'Screens and layers on the left, a live preview in the middle and an inspector on the right that edits the selected layer.',
    files: [
      'index.tsx',
      'data.ts',
      'inspector.tsx',
      'layers.tsx',
      'model.ts',
      'stage.tsx',
    ],
    previewHeight: 860,
  },
  {
    name: 'app-shells-07',
    title: 'Floating sidebar over a map',
    description:
      'A sidebar floats over a city map that pans and zooms, with a filter, a selected place and a bike to hold.',
    files: ['index.tsx', 'city-map.tsx', 'data.ts', 'docks.tsx', 'model.ts'],
    previewHeight: 860,
  },
  {
    name: 'app-shells-08',
    title: 'Top bar and workspace switcher',
    description:
      'A top bar with a workspace switcher and page tabs that become a bottom bar on a phone.',
    files: [
      'index.tsx',
      'bottom-bar.tsx',
      'data.ts',
      'glyphs.ts',
      'model.ts',
      'top-bar.tsx',
    ],
    previewHeight: 860,
  },
  {
    name: 'app-shells-09',
    title: 'Guide with sections',
    description:
      'A guide with its pages in sections, a filter, reading progress, an outline of the page and links to its neighbors.',
    files: [
      'index.tsx',
      'article-page.tsx',
      'contents.tsx',
      'data.ts',
      'model.ts',
    ],
    previewHeight: 860,
  },
];
