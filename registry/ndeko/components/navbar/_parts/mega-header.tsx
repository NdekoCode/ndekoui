'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { MenuIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { MegaDrawer } from './mega-drawer';
import { MegaMenu } from './mega-menu';
import type { HeaderActions, MegaMenuEntry, NavLink } from './mega-model';

const SCROLLED_AFTER_PX = 50;

type ScrollerRef = React.RefObject<HTMLElement | null>;

function scrollTopOf(scroller: HTMLElement | null | undefined) {
  if (scroller) {
    return scroller.scrollTop;
  }
  return window.scrollY;
}

function useIsScrolled(scrollerRef: ScrollerRef | undefined) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef?.current;
    const target = scroller ?? window;
    const readScroll = () => {
      const top = scrollTopOf(scroller);
      setIsScrolled(top > SCROLLED_AFTER_PX);
    };
    target.addEventListener('scroll', readScroll, { passive: true });
    return () => target.removeEventListener('scroll', readScroll);
  }, [scrollerRef]);

  return isScrolled;
}

const BAR =
  'mx-auto mt-2 max-w-7xl px-6 transition-[max-width,padding,background-color,border-color,border-radius,box-shadow,backdrop-filter] duration-300 lg:px-12';

const SCROLLED_BAR =
  'bg-background/50 hairline-ring ring-border max-w-5xl rounded-2xl border border-transparent backdrop-blur-lg lg:px-5';

const GLASS_BAR =
  'bg-background/85 hairline-ring mt-4 max-w-6xl rounded-2xl shadow-[0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_-20px_rgb(0_0_0/0.16)] ring-white/50 backdrop-blur-lg lg:px-5 dark:ring-white/10';

/* A sheet under the bar on a phone; from `lg` up only the actions are left, laid in the bar itself. */
const DRAWER =
  'mb-6 hidden w-full items-center justify-end space-y-8 border border-transparent lg:mb-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0';

const DRAWER_SHEET =
  'max-lg:bg-background max-lg:hairline-ring max-lg:ring-border max-lg:max-h-[calc(var(--navbar-window,100dvh)-7rem)] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:rounded-[22px] max-lg:p-6 max-lg:shadow-[0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_-20px_rgb(0_0_0/0.16)] dark:max-lg:shadow-none';

const ACTION = 'border border-transparent px-2.5 text-sm max-lg:h-11';

function menuButtonLabelOf(isOpen: boolean) {
  if (isOpen) {
    return 'Close menu';
  }
  return 'Open menu';
}

export type MegaHeaderProps = {
  /** The link home, with its mark and its name. */
  logo: React.ReactNode;
  menus: MegaMenuEntry[];
  links: NavLink[];
  actions: HeaderActions;
  /** For a page that opens on a picture: the bar gets a ground of its own from the top. */
  glass?: boolean;
  /** The box whose scroll the bar follows. The window by default. */
  scrollerRef?: ScrollerRef;
};

/** Fixed at the top of the window, or of the nearest ancestor with `contain-layout`. */
export function MegaHeader({
  logo,
  menus,
  links,
  actions,
  glass = false,
  scrollerRef,
}: MegaHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isScrolled = useIsScrolled(scrollerRef);
  const drawerId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // The focused link disappears with the drawer, and the browser would restart
  // the keyboard from the top of the page.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }
      setIsOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

  const closeDrawer = () => setIsOpen(false);
  const toggleDrawer = () => setIsOpen(!isOpen);
  const isGlass = glass && !isScrolled;

  return (
    <header>
      <div className={cn('fixed top-0 z-20 w-full px-2', glass && 'px-4')}>
        <div
          ref={barRef}
          className={cn(BAR, isScrolled && SCROLLED_BAR, isGlass && GLASS_BAR)}
        >
          <div className='relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4'>
            <div className='flex w-full items-center justify-between lg:w-auto'>
              {logo}
              <button
                ref={menuButtonRef}
                type='button'
                onClick={toggleDrawer}
                aria-label={menuButtonLabelOf(isOpen)}
                aria-expanded={isOpen}
                aria-controls={drawerId}
                className='relative z-20 -m-2.5 -mr-4 flex size-11 cursor-pointer items-center justify-center rounded-lg lg:hidden'
              >
                <MenuIcon
                  strokeWidth={1.5}
                  className={cn(
                    'size-6 duration-200',
                    isOpen && 'scale-0 rotate-180 opacity-0'
                  )}
                />
                <XIcon
                  strokeWidth={1.5}
                  className={cn(
                    'absolute inset-0 m-auto size-6 duration-200',
                    !isOpen && 'scale-0 -rotate-180 opacity-0'
                  )}
                />
              </button>
            </div>

            <div className='hidden lg:block'>
              <MegaMenu menus={menus} links={links} anchorRef={barRef} />
            </div>

            <div
              id={drawerId}
              className={cn(DRAWER, DRAWER_SHEET, isOpen && 'block')}
            >
              <MegaDrawer menus={menus} links={links} onFollow={closeDrawer} />
              <div className='flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit'>
                <Button
                  variant='outline'
                  nativeButton={false}
                  render={
                    <a href={actions.secondary.href} onClick={closeDrawer} />
                  }
                  className={cn(ACTION, isScrolled && 'lg:hidden')}
                >
                  {actions.secondary.label}
                </Button>
                <Button
                  nativeButton={false}
                  render={
                    <a href={actions.primary.href} onClick={closeDrawer} />
                  }
                  className={cn(ACTION, isScrolled && 'lg:hidden')}
                >
                  {actions.primary.label}
                </Button>
                <Button
                  nativeButton={false}
                  render={<a href={actions.scrolled.href} />}
                  className={cn(
                    ACTION,
                    'hidden',
                    isScrolled && 'lg:inline-flex'
                  )}
                >
                  {actions.scrolled.label}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
