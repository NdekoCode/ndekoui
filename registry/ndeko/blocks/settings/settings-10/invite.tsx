'use client';

import {
  MailIcon,
  MailPlusIcon,
  RefreshCwIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceMenu } from './choice-menu';
import {
  changeEmail,
  invite,
  INVITE_CHOICES,
  ROLE_HINTS,
  ROLE_LABELS,
  type Invitation,
  type TeamProps,
} from './model';

export function InviteForm({ team, setTeam }: TeamProps) {
  const { email, emailError, role } = team;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setTeam(invite);
  }

  return (
    <form noValidate onSubmit={submit} className='flex flex-col gap-2'>
      <div className='flex flex-col gap-2 @xl:flex-row @xl:items-start'>
        <Field invalid={emailError !== null} className='min-w-0 flex-1 gap-0'>
          <FieldLabel className='sr-only'>Email to invite</FieldLabel>
          <Input
            type='email'
            value={email}
            placeholder='ana@studio.example'
            autoComplete='off'
            onValueChange={(text) => setTeam((now) => changeEmail(now, text))}
          />
          <ErrorPresence error={emailError} />
        </Field>
        <div className='flex gap-2'>
          <ChoiceMenu
            label='Role'
            value={role}
            choices={INVITE_CHOICES}
            onChange={(next) => setTeam((now) => ({ ...now, role: next }))}
            className='w-28'
          />
          <Button type='submit' className='flex-1 @xl:flex-none'>
            <MailPlusIcon />
            Send invitation
          </Button>
        </div>
      </div>
      <p className='text-muted-foreground text-xs'>
        {`${ROLE_LABELS[role]}: ${ROLE_HINTS[role]}`}
      </p>
    </form>
  );
}

type InvitationRowProps = {
  invitation: Invitation;
  onResend: () => void;
  onRevoke: () => void;
};

export function InvitationRow({
  invitation,
  onResend,
  onRevoke,
}: InvitationRowProps) {
  const { email, role, sent, isExpired } = invitation;

  return (
    <li className='flex items-center gap-3 py-2.5 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0'>
      <span
        aria-hidden='true'
        className='bg-foreground/[0.05] text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full'
      >
        <MailIcon className='size-4' />
      </span>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{email}</p>
        <p className='text-muted-foreground truncate text-xs'>
          {isExpired && <span className='@lg:hidden'>{'Expired, '}</span>}
          {`${ROLE_LABELS[role]}, ${sent}`}
        </p>
      </div>
      {isExpired && (
        <Badge variant='warning' className='hidden @lg:inline-flex'>
          Expired
        </Badge>
      )}
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Send again to ${email}`}
        onClick={onResend}
      >
        <RefreshCwIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Withdraw the invitation of ${email}`}
        onClick={onRevoke}
      >
        <XIcon />
      </Button>
    </li>
  );
}
