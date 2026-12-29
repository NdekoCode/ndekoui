'use client';

import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/registry/ndeko/ui/navigation-menu';

import { LIBRARY_CARD, LibraryCardBody } from './library-card';
import {
  GUIDE_SECTIONS,
  isCurrentSection,
  LIBRARY_SECTIONS,
  type LibraryCounts,
} from './navigation';

const LIBRARY_KEY = 'library';

const HIGHLIGHT_TRAVEL = {
  type: 'spring',
  duration: 0.3,
  bounce: 0,
} as const;

const NO_TRAVEL = { duration: 0 } as const;

const PANEL_TIMING = {
  '--duration': '0.25s',
  '--easing': 'var(--ease-out-strong)',
} as CSSProperties;

const BAR_LINK =
  'text-muted-foreground data-active:text-foreground hover:text-foreground focus-visible:ring-ring/25 relative flex h-8 items-center rounded-full px-3 text-[13px] font-medium transition-colors outline-none focus-visible:ring-[3px]';

/** The trigger wears the pill that travels along the bar, in place of its own square hover. */
const BAR_TRIGGER =
  'relative rounded-full hover:bg-transparent data-popup-open:bg-transparent data-[current=true]:text-foreground';

function travelOf(prefersReducedMotion: boolean | null) {
  if (prefersReducedMotion) {
    return NO_TRAVEL;
  }
  return HIGHLIGHT_TRAVEL;
}

function litKeyOf(hoveredKey: string | null, isLibraryOpen: boolean) {
  if (hoveredKey) {
    return hoveredKey;
  }
  if (isLibraryOpen) {
    return LIBRARY_KEY;
  }
  return null;
}

function HoverPill() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const travel = travelOf(prefersReducedMotion);

  return (
    <motion.span
      layoutId='site-nav-hover'
      transition={travel}
      aria-hidden='true'
      className='bg-foreground/[0.06] absolute inset-0 rounded-full'
    />
  );
}

type SectionNavigationProps = {
  pathname: string;
  counts: LibraryCounts;
};

function LibraryPanel({ pathname, counts }: SectionNavigationProps) {
  return (
    <ul className='grid grid-cols-2 gap-1.5'>
      {LIBRARY_SECTIONS.map((section) => {
        const isCurrent = isCurrentSection(pathname, section.href);
        return (
          <li key={section.href}>
            <NavigationMenuPrimitive.Link
              active={isCurrent}
              closeOnClick
              className={LIBRARY_CARD}
              render={<Link href={section.href} />}
            >
              <LibraryCardBody
                section={section}
                count={counts[section.kind]}
                isCurrent={isCurrent}
              />
            </NavigationMenuPrimitive.Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Opens from the left edge of its trigger, so the panel lines up with the page under it. */
function LibraryPopup() {
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        align='start'
        sideOffset={10}
        collisionPadding={16}
        style={PANEL_TIMING}
        className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) before:absolute before:inset-x-0 before:-top-2.5 before:h-2.5 before:content-['']"
      >
        <NavigationMenuPrimitive.Popup className='surface-raised relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) overflow-hidden rounded-xl transition-[opacity,scale] duration-(--duration) ease-(--easing) outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-95 data-starting-style:opacity-0'>
          <NavigationMenuPrimitive.Viewport className='relative h-full w-full overflow-hidden' />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  );
}

/** The sections on a wide screen: the library opens as four cards, the guides are plain links. */
export function SectionNavigation({
  pathname,
  counts,
}: SectionNavigationProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const isLibraryOpen = openKey === LIBRARY_KEY;
  const isInLibrary = LIBRARY_SECTIONS.some((section) =>
    isCurrentSection(pathname, section.href)
  );
  const litKey = litKeyOf(hoveredKey, isLibraryOpen);

  function clearHover() {
    setHoveredKey(null);
  }

  function lightLibrary() {
    setHoveredKey(LIBRARY_KEY);
  }

  return (
    <NavigationMenuPrimitive.Root
      aria-label='Sections'
      value={openKey}
      onValueChange={setOpenKey}
      onPointerLeave={clearHover}
      className='-ms-3 hidden md:block'
    >
      <NavigationMenuList className='gap-0'>
        <NavigationMenuItem value={LIBRARY_KEY}>
          <NavigationMenuTrigger
            data-current={isInLibrary}
            onPointerEnter={lightLibrary}
            onFocus={lightLibrary}
            onBlur={clearHover}
            className={BAR_TRIGGER}
          >
            {litKey === LIBRARY_KEY && <HoverPill />}
            <span className='relative'>Library</span>
          </NavigationMenuTrigger>
          <NavigationMenuContent className='p-1.5 sm:w-[27rem]'>
            <LibraryPanel pathname={pathname} counts={counts} />
          </NavigationMenuContent>
        </NavigationMenuItem>
        {GUIDE_SECTIONS.map((section) => {
          function light() {
            setHoveredKey(section.href);
          }

          return (
            <NavigationMenuItem key={section.href}>
              <NavigationMenuPrimitive.Link
                active={isCurrentSection(pathname, section.href)}
                onPointerEnter={light}
                onFocus={light}
                onBlur={clearHover}
                className={BAR_LINK}
                render={<Link href={section.href} />}
              >
                {litKey === section.href && <HoverPill />}
                <span className='relative'>{section.label}</span>
              </NavigationMenuPrimitive.Link>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
      <LibraryPopup />
    </NavigationMenuPrimitive.Root>
  );
}
