import Link from 'next/link';

import { TravellingPill } from '@/app/_site/travelling-pill';

import { CategoryList } from './category-list';
import type { PublishedFamily } from './families';
import { componentTotalOf } from './full-catalog';
import type { PublishedCategory } from './types';

type CatalogRailProps = {
  families: PublishedFamily<PublishedCategory>[];
  currentSlug: string;
};

function ariaCurrentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page' as const;
  }
  return undefined;
}

const RAIL_LINK =
  'relative flex h-7 shrink-0 items-center gap-2 rounded-full px-3 text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:ring-inset aria-[current=page]:font-medium aria-[current=page]:text-foreground';

export function CatalogRail({ families, currentSlug }: CatalogRailProps) {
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
            const isCurrent = category.slug === currentSlug;
            return (
              <Link
                key={category.slug}
                href={`/components/${category.slug}`}
                scroll={false}
                aria-current={ariaCurrentOf(isCurrent)}
                className={RAIL_LINK}
              >
                {isCurrent && <TravellingPill layoutId='category-rail' />}
                <span className='relative truncate'>{category.name}</span>
                <span className='text-muted-foreground/80 relative ms-auto text-[11px] tabular-nums'>
                  {componentTotalOf(category)}
                </span>
              </Link>
            );
          })}
        </div>
      ))}
    </CategoryList>
  );
}
