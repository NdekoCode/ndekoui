'use client';

import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import Link from 'next/link';

import { MenuIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { LIBRARY_CARD, LibraryCardBody } from './library-card';
import {
  ariaCurrentOf,
  GUIDE_SECTIONS,
  isCurrentSection,
  LIBRARY_SECTIONS,
  type LibraryCounts,
} from './navigation';

const GUIDE_LINK =
  'aria-[current=page]:text-primary-ink data-highlighted:bg-foreground/[0.06] flex h-11 items-center justify-center rounded-lg text-[13px] font-medium outline-none transition-colors';

type SectionMenuProps = {
  pathname: string;
  counts: LibraryCounts;
};

/** The sections on a phone: the same cards as the wide menu, then the guides on one row. */
export function SectionMenu({ pathname, counts }: SectionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Open the sections menu'
            className='md:hidden'
          />
        }
      >
        <MenuIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        sideOffset={14}
        className='w-[calc(100vw-2rem)] max-w-md rounded-xl p-1.5'
      >
        <div className='grid grid-cols-2 gap-1.5'>
          {LIBRARY_SECTIONS.map((section) => {
            const isCurrent = isCurrentSection(pathname, section.href);
            return (
              <MenuPrimitive.LinkItem
                key={section.href}
                aria-current={ariaCurrentOf(isCurrent)}
                className={LIBRARY_CARD}
                render={<Link href={section.href} />}
              >
                <LibraryCardBody
                  section={section}
                  count={counts[section.kind]}
                  isCurrent={isCurrent}
                />
              </MenuPrimitive.LinkItem>
            );
          })}
        </div>
        <div className='mt-1.5 grid grid-cols-3 gap-1.5'>
          {GUIDE_SECTIONS.map((section) => {
            const isCurrent = isCurrentSection(pathname, section.href);
            return (
              <MenuPrimitive.LinkItem
                key={section.href}
                aria-current={ariaCurrentOf(isCurrent)}
                className={GUIDE_LINK}
                render={<Link href={section.href} />}
              >
                {section.label}
              </MenuPrimitive.LinkItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
