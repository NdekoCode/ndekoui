'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { InvitationRow, InviteForm } from './invite';
import { MemberList, RemoveDialog } from './member-list';
import { FIRST_TEAM, resend, revoke, seatsTextOf } from './model';

const CARD =
  'bg-card hairline-ring ring-border flex flex-col gap-4 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export default function Settings10() {
  const [team, setTeam] = useState(FIRST_TEAM);
  const hasInvitations = team.invitations.length > 0;

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full px-4 py-8'>
      <div className='mx-auto flex max-w-3xl flex-col gap-5'>
        <header className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-xl font-semibold'>Members</h1>
            <p className='text-muted-foreground text-[13px]'>
              Who works here and what each person can change.
            </p>
          </div>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {seatsTextOf(team)}
          </p>
        </header>
        <section aria-label='Invitations' className={CARD}>
          <InviteForm team={team} setTeam={setTeam} />
          {hasInvitations && (
            <div>
              <h2 className='text-sm font-medium'>Waiting for an answer</h2>
              <ul className='flex flex-col'>
                {team.invitations.map((invitation) => (
                  <InvitationRow
                    key={invitation.email}
                    invitation={invitation}
                    onResend={() =>
                      setTeam((now) => resend(now, invitation.email))
                    }
                    onRevoke={() =>
                      setTeam((now) => revoke(now, invitation.email))
                    }
                  />
                ))}
              </ul>
            </div>
          )}
        </section>
        <section aria-label='Members' className={cn(CARD, 'min-w-0')}>
          <MemberList team={team} setTeam={setTeam} />
        </section>
      </div>
      <RemoveDialog team={team} setTeam={setTeam} />
      <LiveRegion message={team.spoken} />
    </div>
  );
}
