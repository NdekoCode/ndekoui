'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { NdekoUILLogo } from '@/components/website/icons/ndekoui-logo';
import { GithubIcon, StarIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import type { LibraryCounts } from './navigation';
import { REPOSITORY_URL } from './repository';
import { SectionMenu } from './section-menu';
import { SectionNavigation } from './section-navigation';
import { SiteSearch } from './site-search/site-search';
import { ThemeToggle } from './theme-toggle';

const SCROLLED_AFTER_PX = 8;

const NUMBER_FORMAT = new Intl.NumberFormat('en-US');

function useIsScrolled() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function readScroll() {
      const hasLeftTop = window.scrollY > SCROLLED_AFTER_PX;
      setIsScrolled(hasLeftTop);
    }
    readScroll();
    window.addEventListener('scroll', readScroll, { passive: true });
    return () => window.removeEventListener('scroll', readScroll);
  }, []);

  return isScrolled;
}

function GithubStarLink({ starCount }: { starCount: number | null }) {
  const hasCount = starCount !== null;

  return (
    <Button
      variant='outline'
      size='sm'
      nativeButton={false}
      aria-label='Star ndekoui on GitHub'
      className='hidden rounded-full lg:inline-flex'
      render={<a href={REPOSITORY_URL} />}
    >
      <GithubIcon />
      Star
      <StarIcon className='text-muted-foreground' />
      {hasCount && (
        <span className='text-muted-foreground tabular-nums'>
          {NUMBER_FORMAT.format(starCount)}
        </span>
      )}
    </Button>
  );
}

function containerWidthOf(isWide: boolean) {
  if (isWide) {
    return 'max-w-7xl md:px-8';
  }
  return 'max-w-6xl md:px-6';
}

type HeaderBarProps = {
  counts: LibraryCounts;
  isWide: boolean;
  starCount: number | null;
};

/** The sections on the left, the mark in the middle, the tools on the right. On a phone the mark comes first. */
export function HeaderBar({ counts, isWide, starCount }: HeaderBarProps) {
  const pathname = usePathname();
  const isScrolled = useIsScrolled();

  return (
    <header
      data-scrolled={isScrolled}
      className={cn(
        'sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-200',
        isScrolled &&
          'bg-background/80 shadow-[0_1px_0_var(--border)] backdrop-blur-md'
      )}
    >
      <div
        className={cn(
          'mx-auto flex h-16 w-full items-center gap-4 px-4 md:grid md:grid-cols-[1fr_auto_1fr]',
          containerWidthOf(isWide)
        )}
      >
        <SectionNavigation pathname={pathname} counts={counts} />
        <Link
          href='/'
          className='focus-visible:ring-ring/25 flex w-fit items-center gap-2.5 rounded-lg text-[15px] font-semibold outline-none focus-visible:ring-[3px]'
        >
          <NdekoUILLogo aria-hidden className='size-7' />
          ndekoui
        </Link>
        <div className='ml-auto flex items-center gap-1 md:justify-self-end'>
          <SiteSearch />
          <SectionMenu pathname={pathname} counts={counts} />
          <ThemeToggle />
          <GithubStarLink starCount={starCount} />
        </div>
      </div>
    </header>
  );
}
