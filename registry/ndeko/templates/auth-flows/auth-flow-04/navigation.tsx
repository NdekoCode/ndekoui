'use client';

import {
  Building2Icon,
  GlobeIcon,
  HistoryIcon,
  KeyIcon,
  LaptopIcon,
  LockIcon,
  LogInIcon,
  LogOutIcon,
  UserIcon,
  UserShieldIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

import type { Console } from './console';
import {
  NAV_GROUPS,
  ORGANISATION_NAME,
  SECTION_TEXTS,
  type Section,
} from './data';
import { BrandLine } from './parts';

const LINK =
  'focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const ICONS: Record<Section, React.ReactNode> = {
  profile: <UserIcon className='size-4 shrink-0' />,
  security: <LockIcon className='size-4 shrink-0' />,
  sessions: <LaptopIcon className='size-4 shrink-0' />,
  members: <UsersIcon className='size-4 shrink-0' />,
  roles: <UserShieldIcon className='size-4 shrink-0' />,
  domains: <GlobeIcon className='size-4 shrink-0' />,
  'single-sign-on': <LogInIcon className='size-4 shrink-0' />,
  keys: <KeyIcon className='size-4 shrink-0' />,
  audit: <HistoryIcon className='size-4 shrink-0' />,
};

function linkToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'bg-foreground/[0.07] text-foreground font-medium';
  }
  return 'text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground';
}

function currentMarkOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page';
  }
  return undefined;
}

type NavigationProps = {
  console: Console;
};

export function Navigation({ console }: NavigationProps) {
  const { profile } = console;

  return (
    <div className='flex h-full flex-col gap-6'>
      <div className='px-2.5 pt-1'>
        <BrandLine name={ORGANISATION_NAME}>
          <Building2Icon className='size-4' />
        </BrandLine>
      </div>
      <nav aria-label='Settings' className='flex flex-1 flex-col gap-5'>
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className='flex flex-col gap-1'>
            <p className='text-muted-foreground px-2.5 pb-1 text-xs'>
              {group.label}
            </p>
            {group.sections.map((section) => {
              const isCurrent = section === console.section;
              return (
                <button
                  key={section}
                  type='button'
                  aria-current={currentMarkOf(isCurrent)}
                  className={cn(LINK, linkToneOf(isCurrent))}
                  onClick={() => console.goTo(section)}
                >
                  {ICONS[section]}
                  {SECTION_TEXTS[section].label}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className='flex items-center gap-2.5 px-2.5 pb-1'>
        <Avatar seed={profile.name} />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-[13px] font-medium'>{profile.name}</p>
          <p className='text-muted-foreground truncate text-xs'>
            {profile.email}
          </p>
        </div>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Sign out'
          onClick={console.signOut}
        >
          <LogOutIcon />
        </Button>
      </div>
    </div>
  );
}
