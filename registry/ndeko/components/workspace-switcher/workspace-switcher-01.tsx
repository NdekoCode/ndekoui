'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { ChevronsUpDownIcon, SettingsIcon } from '@/registry/ndeko/lib/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

import {
  SWITCH_CHEVRON,
  SWITCH_TRIGGER,
  WorkspaceFace,
  countText,
} from './_parts/workspace';

const WORKSPACES = [
  { name: 'Halden', members: 18 },
  { name: 'Harbor Freight Co', members: 6 },
  { name: 'Side projects', members: 1 },
];

function hintOf(name: string) {
  const found = WORKSPACES.find((workspace) => workspace.name === name);
  const { members } = found ?? WORKSPACES[0];
  return countText(members, 'member', 'members');
}

export default function WorkspaceSwitcher01() {
  const [chosen, setChosen] = useState(WORKSPACES[0].name);

  return (
    <div className='w-full max-w-64'>
      <DropdownMenu>
        <DropdownMenuTrigger className={SWITCH_TRIGGER}>
          <WorkspaceFace name={chosen} hint={hintOf(chosen)} />
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-64'>
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={chosen}
            onValueChange={(next: string) => setChosen(next)}
          >
            {WORKSPACES.map((option) => (
              <DropdownMenuRadioItem
                key={option.name}
                value={option.name}
                closeOnClick
              >
                <MeshTile
                  seed={option.name}
                  size='sm'
                  className='size-5 rounded-sm'
                />
                <span className='min-w-0 flex-1 truncate'>{option.name}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => toast('The workspace settings would open here')}
          >
            <SettingsIcon />
            Workspace settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LiveRegion message={`${chosen} is open`} />
    </div>
  );
}
