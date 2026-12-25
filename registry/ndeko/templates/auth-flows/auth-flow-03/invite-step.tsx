'use client';

import { PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { ErrorPresence, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceSelect } from './choice-select';
import {
  INVITE_LIMIT,
  ROLES,
  filledCountOf,
  invitesLabelOf,
  type Invite,
} from './data';
import { StepTitle } from './parts';
import type { Session } from './session';
import { BackButton } from './steps';

const ROW =
  'flex items-start gap-2 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0';

type InviteRowProps = {
  session: Session;
  invite: Invite;
  position: number;
  canRemove: boolean;
};

function InviteRow({ session, invite, position, canRemove }: InviteRowProps) {
  return (
    <li className={ROW}>
      <Field invalid={invite.error !== null} className='min-w-0 flex-1 gap-0'>
        <Input
          type='email'
          aria-label={`Email of person ${position}`}
          autoComplete='off'
          placeholder='name@company.com'
          value={invite.email}
          onValueChange={(email) =>
            session.changeInvite(invite.id, { email, error: null })
          }
        />
        <ErrorPresence error={invite.error} />
      </Field>
      <div className='w-28 shrink-0'>
        <ChoiceSelect
          label={`Role of person ${position}`}
          options={ROLES}
          value={invite.role}
          onChange={(role) => session.changeInvite(invite.id, { role })}
        />
      </div>
      <Button
        type='button'
        variant='ghost'
        size='icon'
        aria-label={`Remove person ${position}`}
        disabled={!canRemove}
        onClick={() => session.removeInvite(invite.id)}
      >
        <XIcon />
      </Button>
    </li>
  );
}

type InviteStepProps = {
  session: Session;
};

export function InviteStep({ session }: InviteStepProps) {
  const { invites } = session;
  const filledCount = filledCountOf(invites);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    session.saveInvites();
  }

  return (
    <>
      <StepTitle title='Who works with you?' takesFocus>
        They get an email when the workspace is ready.
      </StepTitle>
      <form noValidate onSubmit={submit} className='flex flex-col gap-5'>
        <ul className='flex flex-col gap-3'>
          {invites.map((invite, index) => (
            <InviteRow
              key={invite.id}
              session={session}
              invite={invite}
              position={index + 1}
              canRemove={invites.length > 1}
            />
          ))}
        </ul>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <Button
            type='button'
            variant='outline'
            disabled={invites.length === INVITE_LIMIT}
            focusableWhenDisabled
            onClick={session.addInvite}
          >
            <PlusIcon />
            Add a person
          </Button>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {`Up to ${INVITE_LIMIT} for now`}
          </p>
        </div>
        <div className='flex gap-2'>
          <BackButton session={session} step='details' />
          <SubmitButton
            label={invitesLabelOf(filledCount)}
            workingLabel='Saving'
            isWorking={false}
            className='min-w-0 flex-1'
          />
        </div>
      </form>
    </>
  );
}
