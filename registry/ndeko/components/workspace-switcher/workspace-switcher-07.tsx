'use client';

import { useState } from 'react';

import { ChevronsUpDownIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import {
  SWITCH_CHEVRON,
  SWITCH_TRIGGER,
  WorkspaceFace,
} from './_parts/workspace';

const WORKSPACES = [
  { name: 'Alder Bakery', seen: 'In March' },
  { name: 'Elmhurst Clinic', seen: 'Last month' },
  { name: 'Halden', seen: 'Just now' },
  { name: 'Harbor Freight Co', seen: '20 min ago' },
  { name: 'Juniper Garden Care', seen: 'Last week' },
  { name: 'Kestrel Studio', seen: 'Yesterday' },
  { name: 'Larkspur Hotel', seen: 'In June' },
  { name: 'Lumen Books', seen: 'Never opened' },
  { name: 'Pine and Oak', seen: 'On Monday' },
];

const FIRST_RECENT = ['Halden', 'Harbor Freight Co', 'Kestrel Studio'];

const RECENT_COUNT = 3;

const KEY = 'text-muted-foreground ml-auto text-xs';

function movedToFront(recent: string[], name: string) {
  const others = recent.filter((other) => other !== name);
  const next = [name, ...others];
  return next.slice(0, RECENT_COUNT);
}

function timeOf(name: string, current: string) {
  if (name === current) {
    return 'Open now';
  }
  const found = WORKSPACES.find((workspace) => workspace.name === name);
  return found?.seen;
}

export default function WorkspaceSwitcher07() {
  const [recent, setRecent] = useState(FIRST_RECENT);
  const [current, previous] = recent;
  const others = WORKSPACES.filter(({ name }) => !recent.includes(name));

  function openWorkspace(name: string) {
    setRecent(movedToFront(recent, name));
  }

  return (
    <div className='flex w-full max-w-72 flex-col gap-2'>
      <DropdownMenu>
        <DropdownMenuTrigger className={SWITCH_TRIGGER}>
          <WorkspaceFace name={current} hint='Open now' />
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='max-h-80 w-72 overflow-y-auto'>
          <DropdownMenuGroup>
            <DropdownMenuGroupLabel>Recent</DropdownMenuGroupLabel>
            {recent.map((name) => (
              <DropdownMenuItem key={name} onClick={() => openWorkspace(name)}>
                <CompanyMark seed={name} className='size-5 rounded-sm' />
                <span className='min-w-0 flex-1 truncate'>{name}</span>
                <span className={KEY}>{timeOf(name, current)}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuGroupLabel>All the others</DropdownMenuGroupLabel>
            {others.map(({ name }) => (
              <DropdownMenuItem key={name} onClick={() => openWorkspace(name)}>
                <CompanyMark seed={name} className='size-5 rounded-sm' />
                <span className='min-w-0 flex-1 truncate'>{name}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant='ghost'
        className='text-muted-foreground self-start'
        onClick={() => openWorkspace(previous)}
      >
        <UndoIcon />
        Back to {previous}
      </Button>
      <LiveRegion message={`${current} is open`} />
    </div>
  );
}
