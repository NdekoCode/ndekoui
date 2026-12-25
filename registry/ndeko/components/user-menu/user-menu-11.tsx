'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  BellIcon,
  CreditCardIcon,
  LogOutIcon,
  UserIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';

type Row = {
  label: string;
  icon: Icon;
  done: string;
};

const ROWS: Row[] = [
  { label: 'Profile', icon: UserIcon, done: 'Your profile would open here' },
  {
    label: 'Notifications',
    icon: BellIcon,
    done: 'Your notifications would open here',
  },
  { label: 'Billing', icon: CreditCardIcon, done: 'Billing would open here' },
  {
    label: 'Sign out',
    icon: LogOutIcon,
    done: 'You would be signed out here',
  },
];

const PHONE =
  'bg-background hairline-ring ring-border relative flex h-[30rem] w-full min-w-0 max-w-xs flex-col overflow-hidden rounded-2xl';

const AVATAR_BUTTON =
  'focus-visible:ring-ring/25 relative flex rounded-full outline-none transition-[box-shadow,scale] duration-150 ease-(--ease-out-strong) after:absolute after:-inset-1.5 focus-visible:ring-[3px] active:scale-[0.97] motion-reduce:active:scale-100';

const SHEET_ROW =
  'active:bg-foreground/5 hover:bg-foreground/5 focus-visible:ring-ring/25 flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-4.5';

const PARCEL =
  'bg-card hairline-ring ring-border flex items-center justify-between gap-3 rounded-xl px-3.5 py-3';

const PARCELS = [
  { name: 'Harbor Freight Co', state: 'Out for delivery' },
  { name: 'Pine and Oak', state: 'Delivered at 9:12' },
  { name: 'Kestrel Studio', state: 'Waiting for pickup' },
];

const SHEET_NAME = 'user-menu-11';

const CLOSER = '[data-sheet-close="user-menu-11"]';

const OPENER = '[data-user-opener]';

export default function UserMenu11() {
  const phoneRef = useRef<HTMLDivElement>(null);
  const focusFrame = useRef(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => () => cancelAnimationFrame(focusFrame.current), []);

  // NOTE: the part that takes the focus is inert until the next frame.
  function focusLater(selector: string) {
    cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => {
      const target = phoneRef.current?.querySelector<HTMLElement>(selector);
      target?.focus();
    });
  }

  function open() {
    setIsOpen(true);
    focusLater(CLOSER);
  }

  function close() {
    setIsOpen(false);
    focusLater(OPENER);
  }

  function choose(row: Row) {
    toast(row.done);
    close();
  }

  return (
    <div ref={phoneRef} className={PHONE}>
      <div inert={isOpen} className='flex flex-1 flex-col gap-3 p-4'>
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-lg font-semibold'>Parcels</h2>
          <button
            type='button'
            data-user-opener=''
            className={AVATAR_BUTTON}
            aria-label='Account of Ilan Brook'
            aria-haspopup='dialog'
            aria-expanded={isOpen}
            onClick={open}
          >
            <Avatar seed='Ilan Brook' className='size-8' />
          </button>
        </div>
        <ul className='flex flex-col gap-2'>
          {PARCELS.map((parcel) => (
            <li key={parcel.name} className={PARCEL}>
              <span className='truncate text-[13px] font-medium'>
                {parcel.name}
              </span>
              <span className='text-muted-foreground shrink-0 text-xs'>
                {parcel.state}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <InlineSheet
        side='bottom'
        isOpen={isOpen}
        onClose={close}
        label='Your account'
        closeLabel='Close your account'
        closer='grip'
        name={SHEET_NAME}
        panelClassName='px-2 pb-2'
      >
        <div className='flex items-center gap-3 px-3 pb-3'>
          <Avatar seed='Ilan Brook' className='size-10' />
          <div className='min-w-0'>
            <p className='truncate text-sm font-medium'>Ilan Brook</p>
            <p className='text-muted-foreground truncate text-xs'>
              ilan@halden.example
            </p>
          </div>
        </div>
        {ROWS.map((row) => (
          <button
            key={row.label}
            type='button'
            className={SHEET_ROW}
            onClick={() => choose(row)}
          >
            <row.icon />
            {row.label}
          </button>
        ))}
      </InlineSheet>
    </div>
  );
}
