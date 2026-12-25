'use client';

import { useState } from 'react';

import { MotionNumber } from '@/components/core/motion-number';
import { MailPlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';

import {
  INVITE_LIMIT,
  inviteLinkOf,
  invitesLineOf,
  placeOf,
  PLACES_PER_INVITE,
  progressOf,
} from './data';
import { TextField, useField, usePageFocus } from './parts';
import { emailProblemOf } from './rules';

function inviteProblemOf(address: string, own: string, invited: string[]) {
  const problem = emailProblemOf(address);
  if (problem) {
    return problem;
  }
  if (address === own) {
    return 'That is your own address';
  }
  if (invited.includes(address)) {
    return 'You already invited this person';
  }
  return null;
}

type PlaceCardProps = {
  email: string;
};

export function PlaceCard({ email }: PlaceCardProps) {
  const [invited, setInvited] = useState<string[]>([]);
  const friend = useField();
  const { focusProblem, focusTitle } = usePageFocus();
  const inviteCount = invited.length;
  const isFull = inviteCount === INVITE_LIMIT;
  const place = placeOf(inviteCount);
  const progress = progressOf(place);
  const link = inviteLinkOf(email);

  function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = friend.value.trim().toLowerCase();
    const problem = inviteProblemOf(address, email, invited);
    if (problem) {
      friend.setError(problem);
      focusProblem();
      return;
    }
    setInvited([address, ...invited]);
    friend.change('');
  }

  function takeBack(address: string) {
    setInvited(invited.filter((known) => known !== address));
    focusTitle();
  }

  return (
    <div className='bg-card hairline-ring ring-border flex w-full flex-col gap-6 rounded-xl p-5 sm:p-6'>
      <div className='flex flex-col gap-3'>
        <div className='flex items-end justify-between gap-4'>
          <div>
            <p className='text-muted-foreground text-xs'>Your place in line</p>
            <p className='text-4xl font-semibold tabular-nums'>
              <MotionNumber value={place} />
            </p>
          </div>
          <p className='text-muted-foreground text-xs'>Illustrative</p>
        </div>
        <div
          aria-hidden='true'
          className='bg-foreground/[0.07] h-1.5 overflow-hidden rounded-full'
        >
          <span
            style={{ scale: `${progress}% 1` }}
            className='bg-primary block h-full w-full origin-left rounded-full transition-[scale] duration-500 ease-(--ease-out-strong) motion-reduce:transition-none'
          />
        </div>
        <p aria-live='polite' className='sr-only'>
          {`Your place in line is ${place}`}
        </p>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          {`Each friend you invite moves you up ${PLACES_PER_INVITE} places.`}
        </p>
      </div>
      <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1.5 pr-2 pl-3'>
        <span className='min-w-0 flex-1 truncate text-[13px]'>{link}</span>
        <CopyButton text={link} label='Copy your invitation link' />
      </div>
      <form noValidate onSubmit={invite} className='flex flex-col gap-3'>
        <TextField
          label='Invite a friend'
          type='email'
          placeholder='friend@company.com'
          field={friend}
          readOnly={isFull}
        />
        <div className='flex items-center justify-between gap-3'>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {invitesLineOf(inviteCount)}
          </p>
          <Button type='submit' variant='outline' disabled={isFull}>
            <MailPlusIcon />
            Send invitation
          </Button>
        </div>
      </form>
      {inviteCount > 0 && (
        <ul
          aria-label='Friends you invited'
          className='hairline-divide-y divide-border'
        >
          {invited.map((address) => (
            <li
              key={address}
              className='flex items-center gap-2.5 py-2 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0'
            >
              <Avatar seed={address} className='size-7' />
              <span className='min-w-0 flex-1 truncate text-[13px]'>
                {address}
              </span>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label={`Take back the invitation for ${address}`}
                onClick={() => takeBack(address)}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
