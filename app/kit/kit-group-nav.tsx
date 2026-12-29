'use client';

import { useEffect, useRef, useState } from 'react';

import { TravellingPill } from '@/app/_site/travelling-pill';

import { kitGroupIdOf } from './kit-group-id';

export type KitGroupLink = {
  id: string;
  title: string;
  count: number;
};

/** The band of the screen, under the header, where a group counts as the one being read. */
const READING_BAND = '-20% 0px -75% 0px';

const PILL_MARGIN_PX = 24;

const PILL =
  'text-muted-foreground hover:text-foreground aria-[current=location]:text-foreground focus-visible:ring-ring/25 relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-[3px]';

function ariaCurrentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'location' as const;
  }
  return undefined;
}

function useGroupInView(groups: readonly KitGroupLink[]) {
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    function follow(entries: IntersectionObserverEntry[]) {
      const entry = entries.find((candidate) => candidate.isIntersecting);
      if (entry) {
        setCurrentId(entry.target.id);
      }
    }

    const observer = new IntersectionObserver(follow, {
      rootMargin: READING_BAND,
    });
    for (const group of groups) {
      const section = document.getElementById(kitGroupIdOf(group.id));
      if (section) {
        observer.observe(section);
      }
    }
    return () => observer.disconnect();
  }, [groups]);

  return currentId;
}

/** The families of the page with their counts. It stays under the header and lights the one being read. */
export function KitGroupNav({ groups }: { groups: readonly KitGroupLink[] }) {
  const currentId = useGroupInView(groups);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const pill = row?.querySelector<HTMLElement>('[aria-current]');
    if (!row || !pill) {
      return;
    }
    row.scrollTo({ left: pill.offsetLeft - PILL_MARGIN_PX });
  }, [currentId]);

  return (
    <nav
      aria-label='Primitive families'
      className='surface-raised sticky top-[4.5rem] z-30 mx-auto max-w-full overflow-hidden rounded-full'
    >
      <div
        ref={rowRef}
        className='relative flex [scrollbar-width:none] overflow-x-auto p-1 motion-safe:scroll-smooth'
      >
        {groups.map((group) => {
          const sectionId = kitGroupIdOf(group.id);
          const isCurrent = sectionId === currentId;
          return (
            <a
              key={group.id}
              href={`#${sectionId}`}
              aria-current={ariaCurrentOf(isCurrent)}
              className={PILL}
            >
              {isCurrent && <TravellingPill layoutId='kit-group' />}
              <span className='relative'>{group.title}</span>
              <span className='relative tabular-nums opacity-70'>
                {group.count}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
