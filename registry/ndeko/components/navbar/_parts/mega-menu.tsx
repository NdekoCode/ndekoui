'use client';

import { useRef } from 'react';
import { NavigationMenu } from '@base-ui/react/navigation-menu';

import { ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import type { MegaMenuEntry, NavLink } from './mega-model';
import { MegaPanel } from './mega-panel';

/** Base UI's own delay before a click may close what a hover opened. */
const PATIENT_CLICK_MS = 500;

/**
 * Base UI keeps a menu open when a click follows the hover that opened it. It
 * forgets that hover when the pointer comes from another open menu, so the
 * click closed the menu it had just reached. This refuses that one closing.
 */
function useClickAfterSwitch() {
  const isOpenRef = useRef(false);
  const switchedAtRef = useRef(-PATIENT_CLICK_MS);

  return (
    value: NavigationMenu.Root.Value,
    details: NavigationMenu.Root.ChangeEventDetails
  ) => {
    const now = details.event.timeStamp;
    const isClosing = value === null || value === undefined;
    const isPress = details.reason === 'trigger-press';
    const justSwitched = now - switchedAtRef.current < PATIENT_CLICK_MS;
    if (isClosing && isPress && justSwitched) {
      details.cancel();
      return;
    }
    const isHover = details.reason === 'trigger-hover';
    if (isOpenRef.current && isHover) {
      switchedAtRef.current = now;
    }
    isOpenRef.current = !isClosing;
  };
}

const MORPH_STYLE = {
  '--duration': '0.25s',
  '--easing': 'var(--ease-out-strong)',
} as React.CSSProperties;

const BAR_ITEM =
  'inline-flex h-8 w-max items-center rounded-md px-4 text-sm font-medium text-muted-foreground outline-none hover:bg-foreground/5 hover:text-foreground focus:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50';

const TRIGGER = cn(
  BAR_ITEM,
  'group/trigger cursor-pointer justify-center transition-[color,box-shadow] focus:text-foreground data-popup-open:bg-foreground/5 data-popup-open:text-foreground'
);

const FLAT_LINK = cn(
  BAR_ITEM,
  'transition-[color,background-color,box-shadow] dark:focus:bg-foreground/12'
);

/* The panels are wide, so the one that leaves and the one that arrives cross
   over a short distance: half their width would sweep the whole screen. */
const CONTENT = [
  'h-full w-[min(64rem,calc(100vw-2rem))] p-2',
  'transition-[opacity,translate] duration-(--duration) ease-(--easing)',
  'data-starting-style:opacity-0 data-ending-style:opacity-0',
  'data-starting-style:data-[activation-direction=left]:-translate-x-10 data-starting-style:data-[activation-direction=right]:translate-x-10',
  'data-ending-style:data-[activation-direction=left]:translate-x-10 data-ending-style:data-[activation-direction=right]:-translate-x-10',
].join(' ');

/* The `before` box bridges the 8px between the bar and the panel, so a pointer
   travelling down to the panel never leaves the menu. */
const POSITIONER =
  "isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-(--duration) ease-(--easing) before:absolute before:content-[''] data-instant:transition-none data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-2.5 data-[side=bottom]:before:h-2.5";

const POPUP =
  'surface-raised relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-2xl transition-[opacity,scale,width,height] duration-(--duration) ease-(--easing) outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-95 data-starting-style:opacity-0';

type MegaMenuProps = {
  menus: MegaMenuEntry[];
  links: NavLink[];
  /** The panels hang from the bar, never from the word that opened them, so they all open in the same place. */
  anchorRef: React.RefObject<HTMLElement | null>;
};

export function MegaMenu({ menus, links, anchorRef }: MegaMenuProps) {
  const keepClickedMenu = useClickAfterSwitch();

  return (
    <NavigationMenu.Root aria-label='Main' onValueChange={keepClickedMenu}>
      <NavigationMenu.List className='flex items-center gap-1'>
        {menus.map((menu) => (
          <NavigationMenu.Item key={menu.label} value={menu.label}>
            <NavigationMenu.Trigger className={TRIGGER}>
              {menu.label}
              <ChevronDownIcon
                strokeWidth={1.5}
                className='relative top-px ml-1.5 size-3 opacity-75 transition-transform duration-200 ease-(--ease-out-strong) group-data-popup-open/trigger:rotate-180'
              />
            </NavigationMenu.Trigger>
            <NavigationMenu.Content className={CONTENT}>
              <MegaPanel columns={menu.columns} />
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        ))}
        {links.map((link) => (
          <NavigationMenu.Item key={link.label}>
            <NavigationMenu.Link
              closeOnClick
              href={link.href}
              className={FLAT_LINK}
            >
              {link.label}
            </NavigationMenu.Link>
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner
          side='bottom'
          sideOffset={8}
          align='center'
          anchor={anchorRef}
          style={MORPH_STYLE}
          className={POSITIONER}
        >
          <NavigationMenu.Popup className={POPUP}>
            <NavigationMenu.Viewport className='relative size-full overflow-hidden' />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  );
}
