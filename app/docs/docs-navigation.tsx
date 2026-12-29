'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useRef } from 'react';

import { TravellingPill } from '@/app/_site/travelling-pill';
import { ScrollArea } from '@/components/website/scroll-area';
import { cn } from '@/lib/utils';
import { SelectNative } from '@/registry/ndeko/ui/select-native';

import { NAVIGATION } from './navigation';

function activeRefOf(
  isActive: boolean,
  activeRef: React.RefObject<HTMLLIElement | null>
) {
  if (isActive) {
    return activeRef;
  }
  return null;
}

/** The families of motion components beside the page, the current one on the pill that travels between them. */
export function NavigationDesktop() {
  const pathname = usePathname();
  const activeRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'auto',
        block: 'nearest',
      });
    }
  }, [pathname]);

  return (
    <aside className='sticky top-16 -ms-3 hidden h-[calc(100dvh-4rem)] w-[232px] shrink-0 pt-8 md:block lg:pt-12'>
      <ScrollArea className='h-full w-full'>
        <nav>
          <ul
            role='list'
            className='h-full pb-9 [&>li:not(:first-child)>div]:pt-6'
          >
            {NAVIGATION.map((item, index) => {
              return (
                <li key={`${item.name}-${index}`}>
                  <div className='text-foreground px-3 pb-2 text-[13px] font-medium'>
                    {item.name}
                  </div>
                  <ul role='list' className='space-y-0.5'>
                    {item.children.map((child) => {
                      const isActive = pathname === child.href;

                      return (
                        <li
                          key={child.href}
                          ref={activeRefOf(isActive, activeRef)}
                        >
                          <Link
                            className={cn(
                              'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 relative flex h-8 w-fit items-center rounded-full px-3 text-[13px] transition-colors outline-none focus-visible:ring-[3px]',
                              isActive && 'text-foreground font-medium'
                            )}
                            href={child.href}
                          >
                            {isActive && (
                              <TravellingPill layoutId='docs-page' />
                            )}
                            <span className='relative'>{child.name}</span>
                            {child?.isNew && (
                              <span className='bg-success/10 text-success-foreground relative ml-2 rounded-full px-1.5 text-[11px] font-medium whitespace-nowrap'>
                                New
                              </span>
                            )}
                            {child?.isUpdated && (
                              <span className='bg-warning/10 text-warning-foreground relative ml-2 rounded-full px-1.5 text-[11px] font-medium whitespace-nowrap'>
                                Updated
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        </nav>
      </ScrollArea>
    </aside>
  );
}

export function NavigationMobile() {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedHref, setSelectedHref] = React.useState(pathname);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const href = e.target.value;
    setSelectedHref(href);
    router.push(href);
  };

  return (
    <div className='block w-full pt-8 md:hidden'>
      <SelectNative
        aria-label='Motion pages'
        className='h-10 w-full rounded-full ps-4 text-sm font-medium'
        value={selectedHref}
        onChange={handleChange}
      >
        {NAVIGATION.map((item) => {
          return (
            <optgroup label={item.name} key={item.name}>
              {item.children.map((child) => (
                <option key={child.href} value={child.href}>
                  {child.name}
                </option>
              ))}
            </optgroup>
          );
        })}
      </SelectNative>
    </div>
  );
}
