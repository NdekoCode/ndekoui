'use client';

import { useState } from 'react';

import {
  ChevronsUpDownIcon,
  TimerIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { FACE_CHEVRON, FACE_TRIGGER, Face, FaceStage } from './_parts/face';

type Status = {
  id: string;
  label: string;
  dot: string;
};

const AVAILABLE: Status = {
  id: 'available',
  label: 'Available',
  dot: 'bg-success',
};

const STATUSES: Status[] = [
  AVAILABLE,
  { id: 'meeting', label: 'In a meeting', dot: 'bg-warning' },
  { id: 'focus', label: 'Focusing', dot: 'bg-info' },
  { id: 'away', label: 'Away', dot: 'bg-muted-foreground/60' },
];

type Expiry = {
  id: string;
  label: string;
  until: string;
};

const NEVER: Expiry = { id: 'never', label: 'Never', until: '' };

const EXPIRIES: Expiry[] = [
  { id: 'half-hour', label: 'In 30 minutes', until: 'for 30 minutes' },
  { id: 'hour', label: 'In 1 hour', until: 'for 1 hour' },
  { id: 'today', label: 'At the end of the day', until: 'until tonight' },
  NEVER,
];

const DOT = 'size-2 shrink-0 rounded-full';

const FACE_DOT =
  'ring-card absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 transition-colors duration-150';

function statusOf(id: string) {
  const found = STATUSES.find((status) => status.id === id);
  return found ?? AVAILABLE;
}

function expiryOf(id: string) {
  const found = EXPIRIES.find((expiry) => expiry.id === id);
  return found ?? NEVER;
}

function hintOf(status: Status, expiry: Expiry) {
  const isDefault = status === AVAILABLE;
  const neverEnds = expiry === NEVER;
  if (isDefault || neverEnds) {
    return status.label;
  }
  return `${status.label} ${expiry.until}`;
}

export default function UserMenu02() {
  const [statusId, setStatusId] = useState('meeting');
  const [expiryId, setExpiryId] = useState('hour');
  const status = statusOf(statusId);
  const hint = hintOf(status, expiryOf(expiryId));
  const isDefault = status === AVAILABLE;

  return (
    <FaceStage>
      <DropdownMenu>
        <DropdownMenuTrigger className={FACE_TRIGGER}>
          <Face name='Ilan Brook' hint={hint}>
            <span className={cn(FACE_DOT, status.dot)} />
          </Face>
          <ChevronsUpDownIcon className={FACE_CHEVRON} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-61'>
          <DropdownMenuLabel>Status</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={statusId}
            onValueChange={(next: string) => setStatusId(next)}
          >
            {STATUSES.map((option) => (
              <DropdownMenuRadioItem key={option.id} value={option.id}>
                <span className={cn(DOT, option.dot)} />
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger disabled={isDefault}>
              <TimerIcon />
              Clear it
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className='w-48'>
              <DropdownMenuRadioGroup
                value={expiryId}
                onValueChange={(next: string) => setExpiryId(next)}
              >
                {EXPIRIES.map((option) => (
                  <DropdownMenuRadioItem key={option.id} value={option.id}>
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem
            disabled={isDefault}
            onClick={() => setStatusId(AVAILABLE.id)}
          >
            <XIcon />
            Clear now
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LiveRegion message={hint} />
    </FaceStage>
  );
}
