'use client';

import { useState } from 'react';

import {
  ChevronsUpDownIcon,
  CreditCardIcon,
  UserRoundPlusIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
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

import {
  FACE_CHEVRON,
  FACE_TRIGGER,
  Face,
  FaceStage,
  notice,
} from './_parts/face';

type Role = 'Owner' | 'Editor' | 'Viewer';

type Organisation = {
  name: string;
  role: Role;
};

const ORGANISATIONS: Organisation[] = [
  { name: 'Halden', role: 'Owner' },
  { name: 'Harbor Freight Co', role: 'Editor' },
  { name: 'Kestrel Studio', role: 'Viewer' },
];

const REASON = 'text-muted-foreground ml-auto text-xs';

function organisationOf(name: string) {
  const found = ORGANISATIONS.find(
    (organisation) => organisation.name === name
  );
  return found ?? ORGANISATIONS[0];
}

export default function UserMenu08() {
  const [chosen, setChosen] = useState(ORGANISATIONS[0].name);
  const { name, role } = organisationOf(chosen);
  const hint = `${role} at ${name}`;
  const canInvite = role !== 'Viewer';
  const canPay = role === 'Owner';

  return (
    <FaceStage>
      <DropdownMenu>
        <DropdownMenuTrigger className={FACE_TRIGGER}>
          <Face name='Naomi Adler' hint={hint} />
          <ChevronsUpDownIcon className={FACE_CHEVRON} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-68'>
          <DropdownMenuLabel>Work as</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={chosen}
            onValueChange={(next: string) => setChosen(next)}
          >
            {ORGANISATIONS.map((option) => (
              <DropdownMenuRadioItem key={option.name} value={option.name}>
                <CompanyMark seed={option.name} size='sm' />
                <span className='min-w-0 flex-1 truncate'>{option.name}</span>
                <span className='text-muted-foreground text-xs'>
                  {option.role}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={notice('The list of members would open here')}
          >
            <UsersIcon />
            Members
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!canInvite}
            onClick={notice('The invitation form would open here')}
          >
            <UserRoundPlusIcon />
            Invite
            {!canInvite && <span className={REASON}>Editors only</span>}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!canPay}
            onClick={notice('Billing would open here')}
          >
            <CreditCardIcon />
            Billing
            {!canPay && <span className={REASON}>Owner only</span>}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LiveRegion message={hint} />
    </FaceStage>
  );
}
