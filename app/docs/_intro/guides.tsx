import Link from 'next/link';

import { Tray, TRAY_CELL, TRAY_CELL_LINK } from '@/app/_site/tray';
import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

const GUIDES = [
  {
    href: '/docs/installation',
    name: 'Installation',
    description: 'Set up the shadcn CLI and the theme, then add any item.',
  },
  {
    href: '/mcp/connect',
    name: 'MCP server',
    description: 'Let Claude, Cursor or Codex search and install for you.',
  },
  {
    href: '/themes',
    name: 'Themes',
    description: 'Pick the colours, check their contrast and copy the theme.',
  },
  {
    href: '/components',
    name: 'Components',
    description: 'Try every component, then read its code.',
  },
];

/** Where a person goes from the introduction: one cell per guide. */
export function Guides() {
  return (
    <Tray className='not-prose sm:grid-cols-2'>
      {GUIDES.map((guide) => (
        <Link
          key={guide.href}
          href={guide.href}
          className={cn(
            TRAY_CELL,
            TRAY_CELL_LINK,
            'group flex min-h-32 flex-col justify-between gap-6 p-5'
          )}
        >
          <span className='flex items-center gap-1 text-base font-medium'>
            {guide.name}
            <ArrowRightIcon className='text-muted-foreground size-3.5 transition-transform duration-150 group-hover:translate-x-0.5' />
          </span>
          <span className='text-muted-foreground text-[13px]'>
            {guide.description}
          </span>
        </Link>
      ))}
    </Tray>
  );
}
