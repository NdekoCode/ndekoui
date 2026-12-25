'use client';

import { useRef, useState } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import {
  ChartBarIcon,
  CreditCardIcon,
  EllipsisIcon,
  InboxIcon,
  LogOutIcon,
  PackageIcon,
  SlidersIcon,
  UserIcon,
  UsersIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { FACE_CHEVRON, FACE_TRIGGER, Face, notice } from './_parts/face';

type Row = {
  label: string;
  icon: Icon;
};

const ROWS: Row[] = [
  { label: 'Inbox', icon: InboxIcon },
  { label: 'Orders', icon: PackageIcon },
  { label: 'Customers', icon: UsersIcon },
  { label: 'Reports', icon: ChartBarIcon },
];

const PANEL =
  'bg-sidebar hairline-ring ring-border flex h-96 w-full min-w-0 max-w-60 flex-col rounded-xl p-2';

const NAV_ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 aria-[current=page]:bg-foreground/[0.07] flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-4';

const ROOM_REM = 43;

const MENU_GAP = 14;

function ariaCurrentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page';
  }
  return undefined;
}

function menuSideOf(isNarrow: boolean) {
  if (isNarrow) {
    return 'top';
  }
  return 'right';
}

export default function UserMenu06() {
  const roomRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(roomRef, ROOM_REM);
  const [current, setCurrent] = useState('Orders');

  return (
    <div ref={roomRef} className='flex w-full justify-center'>
      <div className={PANEL}>
        <nav aria-label='Halden' className='flex flex-1 flex-col gap-px'>
          {ROWS.map((row) => (
            <button
              key={row.label}
              type='button'
              className={NAV_ROW}
              aria-current={ariaCurrentOf(current === row.label)}
              onClick={() => setCurrent(row.label)}
            >
              <row.icon />
              {row.label}
            </button>
          ))}
        </nav>
        <DropdownMenu>
          <DropdownMenuTrigger className={FACE_TRIGGER}>
            <Face name='Ilan Brook' hint='ilan@halden.example' />
            <EllipsisIcon className={FACE_CHEVRON} />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={menuSideOf(isNarrow)}
            align='end'
            sideOffset={MENU_GAP}
            className='w-52'
          >
            <DropdownMenuItem onClick={notice('Your profile would open here')}>
              <UserIcon />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={notice('Billing would open here')}>
              <CreditCardIcon />
              Billing
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={notice('The preferences would open here')}
            >
              <SlidersIcon />
              Preferences
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={notice('You would be signed out here')}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
