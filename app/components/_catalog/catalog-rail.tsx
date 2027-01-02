import Link from 'next/link';
import { Fragment } from 'react';

import { TravellingPill } from '@/app/_site/travelling-pill';
import { cn } from '@/registry/ndeko/lib/utils';

import { CategoryList } from './category-list';
import type { PublishedFamily } from './families';
import { componentTotalOf } from './full-catalog';
import { motionPagePathOf } from './motion-categories';
import type { MotionEntry, PublishedCategory } from './types';

type CatalogRailProps = {
  families: PublishedFamily<PublishedCategory>[];
  currentSlug: string;
  /** The registry name of the motion component whose page is open. */
  currentItem?: string;
};

function ariaCurrentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page' as const;
  }
  return undefined;
}

const RAIL_LINK =
  'relative flex h-7 shrink-0 items-center gap-2 rounded-full px-3 text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:ring-inset aria-[current=page]:font-medium aria-[current=page]:text-foreground';

/** The category of an open item stays lit, without being the current page. */
const OPEN_CATEGORY = 'text-foreground font-medium';

type MotionLinksProps = {
  entries: MotionEntry[];
  currentItem?: string;
};

/** The motion components of the open category. */
function MotionLinks({ entries, currentItem }: MotionLinksProps) {
  return (
    <ul className='border-border ms-4 flex flex-col gap-0.5 border-s ps-1.5'>
      {entries.map((entry) => {
        const isCurrent = entry.name === currentItem;
        return (
          <li key={entry.name}>
            <Link
              href={motionPagePathOf(entry.slug)}
              scroll={false}
              aria-current={ariaCurrentOf(isCurrent)}
              className={RAIL_LINK}
            >
              {isCurrent && <TravellingPill layoutId='category-rail' />}
              <span className='relative truncate'>{entry.title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CatalogRail({
  families,
  currentSlug,
  currentItem,
}: CatalogRailProps) {
  return (
    <CategoryList
      name='rail'
      aria-label='Component categories'
      className='sticky top-20 -ms-3 hidden max-h-[calc(100dvh-6rem)] flex-col gap-5 overflow-y-auto pb-6 lg:flex'
    >
      {families.map((family) => (
        <div key={family.name} className='flex flex-col gap-1'>
          <p className='text-foreground px-3 pb-1 text-[13px] font-medium'>
            {family.name}
          </p>
          {family.categories.map((category) => {
            const isOpen = category.slug === currentSlug;
            const isCurrent = isOpen && !currentItem;
            const hasMotion = category.motion.length > 0;
            const showsMotion = isOpen && hasMotion;
            return (
              <Fragment key={category.slug}>
                <Link
                  href={`/components/${category.slug}`}
                  scroll={false}
                  aria-current={ariaCurrentOf(isCurrent)}
                  className={cn(RAIL_LINK, isOpen && OPEN_CATEGORY)}
                >
                  {isCurrent && <TravellingPill layoutId='category-rail' />}
                  <span className='relative truncate'>{category.name}</span>
                  <span className='text-muted-foreground/80 relative ms-auto text-[11px] tabular-nums'>
                    {componentTotalOf(category)}
                  </span>
                </Link>
                {showsMotion && (
                  <MotionLinks
                    entries={category.motion}
                    currentItem={currentItem}
                  />
                )}
              </Fragment>
            );
          })}
        </div>
      ))}
    </CategoryList>
  );
}
