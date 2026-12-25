'use client';

import { useState } from 'react';

import { CheckIcon, ChevronsUpDownIcon } from '@/registry/ndeko/lib/icons';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import {
  SWITCH_CHEVRON,
  SWITCH_TRIGGER,
  WorkspaceFace,
} from './_parts/workspace';

type Workspace = {
  name: string;
  plan: string;
};

const WORKSPACES: Workspace[] = [
  { name: 'Halden', plan: 'Business' },
  { name: 'Harbor Freight Co', plan: 'Team' },
  { name: 'Kestrel Studio', plan: 'Team' },
  { name: 'Pine and Oak', plan: 'Free' },
  { name: 'Lumen Books', plan: 'Free' },
  { name: 'Northlight Dental', plan: 'Team' },
  { name: 'Alder Bakery', plan: 'Free' },
  { name: 'Birchfield School', plan: 'Business' },
  { name: 'Copper Lane Cafe', plan: 'Free' },
  { name: 'Drift Surf Club', plan: 'Free' },
  { name: 'Elmhurst Clinic', plan: 'Business' },
  { name: 'Fable Toys', plan: 'Team' },
  { name: 'Granite Works', plan: 'Business' },
  { name: 'Hollow Tree Press', plan: 'Free' },
  { name: 'Ivory Piano Rooms', plan: 'Free' },
  { name: 'Juniper Garden Care', plan: 'Team' },
  { name: 'Larkspur Hotel', plan: 'Business' },
  { name: 'Marlow Cycles', plan: 'Team' },
  { name: 'Nettle Tea House', plan: 'Free' },
  { name: 'Orchard Street Dance', plan: 'Free' },
  { name: 'Quarry Climbing', plan: 'Team' },
  { name: 'Redwood Movers', plan: 'Business' },
  { name: 'Saltmarsh Gallery', plan: 'Free' },
  { name: 'Tidewater Boats', plan: 'Team' },
];

function hintOf(name: string) {
  const found = WORKSPACES.find((workspace) => workspace.name === name);
  const { plan } = found ?? WORKSPACES[0];
  return `${plan} plan`;
}

type WorkspaceRowProps = {
  workspace: Workspace;
  isOpenNow: boolean;
  onChoose: () => void;
};

function WorkspaceRow({ workspace, isOpenNow, onChoose }: WorkspaceRowProps) {
  return (
    <CommandItem value={workspace.name} onSelect={onChoose}>
      <CompanyMark seed={workspace.name} className='size-5 rounded-sm' />
      <span className='min-w-0 flex-1 truncate'>{workspace.name}</span>
      {isOpenNow && (
        <>
          <CheckIcon className='size-4' />
          <span className='sr-only'>Open now</span>
        </>
      )}
      {!isOpenNow && (
        <span className='text-muted-foreground text-xs'>{workspace.plan}</span>
      )}
    </CommandItem>
  );
}

export default function WorkspaceSwitcher02() {
  const [chosen, setChosen] = useState('Marlow Cycles');
  const [isOpen, setIsOpen] = useState(false);

  function choose(name: string) {
    setChosen(name);
    setIsOpen(false);
  }

  return (
    <div className='w-full max-w-72'>
      <Popover open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
        <PopoverTrigger className={SWITCH_TRIGGER}>
          <WorkspaceFace name={chosen} hint={hintOf(chosen)} />
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
        </PopoverTrigger>
        <PopoverContent align='start' className='w-72 p-0'>
          <Command label='Workspaces'>
            <CommandInput
              placeholder='Search 24 workspaces'
              aria-label='Search workspaces'
            />
            <CommandList className='max-h-64'>
              <CommandEmpty>No workspace has that name</CommandEmpty>
              <CommandGroup heading='Workspaces'>
                {WORKSPACES.map((workspace) => (
                  <WorkspaceRow
                    key={workspace.name}
                    workspace={workspace}
                    isOpenNow={chosen === workspace.name}
                    onChoose={() => choose(workspace.name)}
                  />
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <LiveRegion message={`${chosen} is open`} />
    </div>
  );
}
