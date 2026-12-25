'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { CheckIcon, ChevronsUpDownIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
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
  countText,
} from './_parts/workspace';

type Invitation = {
  name: string;
  host: string;
};

const INVITATIONS: Invitation[] = [
  { name: 'Lumen Books', host: 'Rosa Lind' },
  { name: 'Northlight Dental', host: 'Mika Sorel' },
];

const OWN = ['Halden', 'Kestrel Studio'];

const ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-4 [&_svg]:shrink-0';

const HEADING = 'text-muted-foreground px-2 pt-2 pb-1 text-xs font-medium';

const INVITATION =
  'flex items-center gap-2.5 px-2 py-1.5 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none';

const DOT =
  'bg-primary ring-card absolute top-1.5 left-8 size-2.5 rounded-full ring-2';

function hintOf(waiting: number) {
  if (waiting === 0) {
    return 'No invitation waiting';
  }
  return countText(waiting, 'invitation', 'invitations');
}

type InvitationRowProps = {
  invitation: Invitation;
  onAccept: () => void;
  onDecline: () => void;
};

function InvitationRow({
  invitation,
  onAccept,
  onDecline,
}: InvitationRowProps) {
  return (
    <li className={INVITATION}>
      <CompanyMark seed={invitation.name} className='size-7 rounded-md' />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{invitation.name}</p>
        <p className='text-muted-foreground truncate text-xs'>
          From {invitation.host}
        </p>
      </div>
      <Button
        variant='ghost'
        size='sm'
        aria-label={`Decline ${invitation.name}`}
        onClick={onDecline}
      >
        Decline
      </Button>
      <Button
        variant='outline'
        size='sm'
        aria-label={`Join ${invitation.name}`}
        onClick={onAccept}
      >
        Join
      </Button>
    </li>
  );
}

export default function WorkspaceSwitcher06() {
  const [own, setOwn] = useState(OWN);
  const [waiting, setWaiting] = useState(INVITATIONS);
  const [chosen, setChosen] = useState(OWN[0]);
  const [isOpen, setIsOpen] = useState(false);
  const hint = hintOf(waiting.length);
  const hasWaiting = waiting.length > 0;

  function choose(name: string) {
    setChosen(name);
    setIsOpen(false);
  }

  function takeOut(invitation: Invitation) {
    setWaiting(waiting.filter((other) => other !== invitation));
  }

  function accept(invitation: Invitation) {
    takeOut(invitation);
    setOwn([...own, invitation.name]);
    toast.success('You joined the workspace');
  }

  function decline(invitation: Invitation) {
    takeOut(invitation);
    toast('Invitation declined', {
      action: {
        label: 'Undo',
        onClick: () => setWaiting((current) => [...current, invitation]),
      },
    });
  }

  return (
    <div className='relative w-full max-w-72'>
      <Popover open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
        <PopoverTrigger className={SWITCH_TRIGGER}>
          <WorkspaceFace name={chosen} hint={hint} />
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
          {hasWaiting && <span aria-hidden='true' className={DOT} />}
        </PopoverTrigger>
        <PopoverContent
          align='start'
          className='w-80 max-w-[calc(100vw-2rem)] p-1'
        >
          <div role='group' aria-label='Your workspaces'>
            {own.map((name) => (
              <button
                key={name}
                type='button'
                className={ROW}
                aria-pressed={chosen === name}
                onClick={() => choose(name)}
              >
                <CompanyMark seed={name} className='size-5 rounded-sm' />
                <span className='min-w-0 flex-1 truncate'>{name}</span>
                {chosen === name && <CheckIcon />}
              </button>
            ))}
          </div>
          {hasWaiting && (
            <>
              <p className={HEADING}>Invitations</p>
              <ul>
                {waiting.map((invitation) => (
                  <InvitationRow
                    key={invitation.name}
                    invitation={invitation}
                    onAccept={() => accept(invitation)}
                    onDecline={() => decline(invitation)}
                  />
                ))}
              </ul>
            </>
          )}
        </PopoverContent>
      </Popover>
      <LiveRegion message={hint} />
    </div>
  );
}
