'use client';

import {
  BellIcon,
  CircleUserRoundIcon,
  KeyboardIcon,
  LogOutIcon,
} from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { notice } from './_parts/face';

const BAR =
  'bg-card hairline-ring ring-border flex h-12 w-full min-w-0 max-w-sm items-center gap-1.5 rounded-xl pr-2.5 pl-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const AVATAR_BUTTON =
  'focus-visible:ring-ring/25 data-popup-open:ring-foreground/10 ml-1 flex rounded-full outline-none transition-[box-shadow,scale] duration-150 ease-(--ease-out-strong) focus-visible:ring-[3px] active:scale-[0.97] data-popup-open:ring-[3px] motion-reduce:active:scale-100';

const HEAD = 'flex items-center gap-2.5 px-2 py-2';

export default function UserMenu05() {
  return (
    <div className={BAR}>
      <p className='min-w-0 flex-1 truncate text-sm font-medium'>Orders</p>
      <Button
        variant='ghost'
        size='icon'
        className='text-muted-foreground'
        aria-label='Notifications'
        onClick={notice('Your notifications would open here')}
      >
        <BellIcon />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={AVATAR_BUTTON}
          aria-label='Account of Rosa Lind'
        >
          <Avatar seed='Rosa Lind' className='size-7' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-60'>
          <div className={HEAD}>
            <Avatar seed='Rosa Lind' className='size-9' />
            <div className='min-w-0'>
              <p className='truncate text-[13px] font-medium'>Rosa Lind</p>
              <p className='text-muted-foreground truncate text-xs'>
                rosa@halden.example
              </p>
            </div>
          </div>
          <DropdownMenuItem onClick={notice('Your account would open here')}>
            <CircleUserRoundIcon />
            Manage account
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={notice('The keyboard guide would open here')}
          >
            <KeyboardIcon />
            Keyboard shortcuts
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={notice('You would be signed out here')}>
            <LogOutIcon />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
