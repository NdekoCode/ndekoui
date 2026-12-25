'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { TagsInput } from '@/registry/ndeko/ui/tags-input';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-4 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const SEATS = 6;

const SEND_MS = 900;

const MEMBER = 'ada@fernhall.example';

const FULL = 'No seat left on this plan.';

type Role = 'Editor' | 'Viewer';

type Invite = {
  email: string;
  role: Role;
};

const ROLES: Segment<Role>[] = [
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
];

function isEmail(text: string) {
  const at = text.indexOf('@');
  const hasName = at > 0;
  const domain = text.slice(at + 1);
  const hasDot = domain.includes('.');
  const isClosed = !domain.startsWith('.') && !domain.endsWith('.');
  return hasName && hasDot && isClosed;
}

function seatsTextOf(free: number) {
  if (free === 0) {
    return FULL;
  }
  return `${countOf(free, 'seat')} left on this plan.`;
}

function sendLabelOf(count: number, isSending: boolean) {
  if (isSending) {
    return 'Sending';
  }
  if (count === 0) {
    return 'Send invitations';
  }
  return `Send ${countOf(count, 'invitation')}`;
}

export default function TagsInput01() {
  const [emails, setEmails] = useState(['noah@fernhall.example']);
  const [role, setRole] = useState<Role>('Editor');
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isSending, setIsSending] = useState(false);
  const count = emails.length;
  const openSeats = SEATS - invites.length;
  const free = openSeats - count;
  const hasInvites = invites.length > 0;

  const finishSending = useEffectEvent(() => {
    const sent = emails.map((email) => ({ email, role }));
    setInvites([...invites, ...sent]);
    setEmails([]);
    setIsSending(false);
  });

  useEffect(() => {
    if (!isSending) {
      return;
    }
    const timer = setTimeout(() => finishSending(), SEND_MS);
    return () => clearTimeout(timer);
  }, [isSending]);

  function problemOf(email: string, accepted: string[]) {
    if (accepted.length >= openSeats) {
      return FULL;
    }
    if (!isEmail(email)) {
      return `${email} is not an email address.`;
    }
    if (email === MEMBER) {
      return `${email} is already on the team.`;
    }
    const isWaiting = invites.some((invite) => invite.email === email);
    if (isWaiting) {
      return `${email} already has an invitation.`;
    }
    return null;
  }

  function cancel(email: string) {
    setInvites(invites.filter((invite) => invite.email !== email));
  }

  return (
    <section aria-label='Invite people' className={CARD}>
      <div>
        <h3 className='text-sm font-medium'>Invite people to Fernhall</h3>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {seatsTextOf(free)}
        </p>
      </div>
      <TagsInput
        label='Email addresses'
        placeholder='name@company.example'
        hint='Paste a whole list, commas and spaces are fine.'
        value={emails}
        disabled={isSending}
        validate={problemOf}
        onValueChange={setEmails}
      />
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Segments
          label='Role of the people invited'
          value={role}
          segments={ROLES}
          onValueChange={setRole}
        />
        <Button
          disabled={count === 0 || isSending}
          onClick={() => setIsSending(true)}
        >
          {sendLabelOf(count, isSending)}
        </Button>
      </div>
      <AnimatedSize>
        {hasInvites && (
          <ul className='flex flex-col gap-1'>
            {invites.map((invite) => (
              <li
                key={invite.email}
                className='flex h-10 items-center gap-2.5 transition-opacity duration-200 starting:opacity-0'
              >
                <Avatar seed={invite.email} className='size-6 shrink-0' />
                <span className='min-w-0 flex-1 truncate text-[13px]'>
                  {invite.email}
                </span>
                <Badge variant='secondary'>{invite.role}</Badge>
                <Button
                  variant='ghost'
                  size='sm'
                  aria-label={`Cancel the invitation of ${invite.email}`}
                  onClick={() => cancel(invite.email)}
                >
                  Cancel
                </Button>
              </li>
            ))}
          </ul>
        )}
      </AnimatedSize>
    </section>
  );
}
