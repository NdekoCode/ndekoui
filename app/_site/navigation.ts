import type { ComponentType } from 'react';

import {
  BlocksIcon,
  ComponentIcon,
  LayersIcon,
  LayoutIcon,
} from '@/registry/ndeko/lib/icons';

export type LibraryKind = 'primitives' | 'components' | 'blocks' | 'templates';

export type LibraryCounts = Record<LibraryKind, number>;

export type LibrarySection = {
  kind: LibraryKind;
  href: string;
  label: string;
  /** What one of them is, for someone who does not know the words of the library yet. */
  detail: string;
  Icon: ComponentType<{ className?: string }>;
};

export const LIBRARY_SECTIONS: LibrarySection[] = [
  {
    kind: 'components',
    href: '/components',
    label: 'Components',
    detail: 'Finished pieces, in many variants',
    Icon: ComponentIcon,
  },
  {
    kind: 'blocks',
    href: '/blocks',
    label: 'Blocks',
    detail: 'Whole sections of a screen',
    Icon: BlocksIcon,
  },
  {
    kind: 'templates',
    href: '/templates',
    label: 'Templates',
    detail: 'Complete pages, ready to fill',
    Icon: LayoutIcon,
  },
  {
    kind: 'primitives',
    href: '/kit',
    label: 'Primitives',
    detail: 'The parts everything is made of',
    Icon: LayersIcon,
  },
];

export const GUIDE_SECTIONS = [
  { href: '/themes', label: 'Themes' },
  { href: '/docs', label: 'Motion' },
  { href: '/mcp/connect', label: 'MCP' },
];

export function isCurrentSection(pathname: string, href: string) {
  const isExact = pathname === href;
  const isNested = pathname.startsWith(`${href}/`);
  return isExact || isNested;
}

export function ariaCurrentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page' as const;
  }
  return undefined;
}
