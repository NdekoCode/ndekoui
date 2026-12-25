'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  ChevronRightIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MailOpenIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { AuthCard, AuthHead } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

import { ROLE_LABELS, type OrgRole } from './_parts/account-kit';

const OPEN_MS = 1000;

const JOIN_MS = 900;

const CHOICE =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-start transition-[background-color,scale] duration-150 outline-none focus-visible:ring-[3px] active:scale-[0.99] disabled:pointer-events-none';

const MARK = 'size-9 rounded-lg';

const SECTION_LABEL = 'text-muted-foreground px-2 pb-1 text-xs font-medium';

type Organisation = {
  id: string;
  name: string;
  role: OrgRole;
  members: number;
  isLast?: boolean;
};

type Invitation = Organisation & { inviter: string };

const ORGANISATIONS: Organisation[] = [
  {
    id: 'fernhollow',
    name: 'Fernhollow',
    role: 'admin',
    members: 14,
    isLast: true,
  },
  {
    id: 'tarn',
    name: 'Tarn & Ash Bookbinding Cooperative',
    role: 'member',
    members: 6,
  },
];

const INVITATIONS: Invitation[] = [
  {
    id: 'quillmoor',
    name: 'Quillmoor',
    role: 'member',
    members: 23,
    inviter: 'Oskar Vell',
  },
  {
    id: 'lanternfield',
    name: 'Lanternfield',
    role: 'viewer',
    members: 1,
    inviter: 'Juno Hask',
  },
];

type Answer = 'waiting' | 'joining' | 'joined' | 'declined';

const FIRST_ANSWERS: Record<string, Answer> = {
  quillmoor: 'waiting',
  lanternfield: 'waiting',
};

function factsOf(organisation: Organisation) {
  const members = countOf(organisation.members, 'member');
  return `${ROLE_LABELS[organisation.role]} · ${members}`;
}

function isOpen(answer: Answer) {
  return answer === 'waiting' || answer === 'joining';
}

type OrganisationChoiceProps = {
  organisation: Organisation;
  isNew?: boolean;
  isOpening: boolean;
  isBlocked: boolean;
  onOpen: (organisation: Organisation) => void;
};

function OrganisationChoice({
  organisation,
  isNew = false,
  isOpening,
  isBlocked,
  onOpen,
}: OrganisationChoiceProps) {
  return (
    <button
      type='button'
      disabled={isBlocked}
      onClick={() => onOpen(organisation)}
      className={CHOICE}
    >
      <CompanyMark seed={organisation.name} className={MARK} />
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='flex min-w-0 items-center gap-1.5'>
          <span className='truncate text-[13px] font-medium'>
            {organisation.name}
          </span>
          {organisation.isLast && (
            <Badge variant='secondary'>Last opened</Badge>
          )}
          {isNew && <Badge variant='success'>Joined</Badge>}
        </span>
        <span className='text-muted-foreground truncate text-xs'>
          {factsOf(organisation)}
        </span>
      </span>
      {isOpening && (
        <LoaderCircleIcon className='text-muted-foreground size-4 shrink-0 animate-spin' />
      )}
      {!isOpening && (
        <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
      )}
    </button>
  );
}

type InvitationRowProps = {
  invitation: Invitation;
  answer: Answer;
  onAccept: () => void;
  onDecline: () => void;
};

function InvitationRow({
  invitation,
  answer,
  onAccept,
  onDecline,
}: InvitationRowProps) {
  const { name, inviter, role } = invitation;
  const isJoining = answer === 'joining';

  return (
    <Fold open={isOpen(answer)}>
      <div className='bg-primary/[0.05] mb-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg p-2'>
        <CompanyMark seed={name} className={MARK} />
        <div className='flex min-w-0 flex-1 basis-40 flex-col gap-0.5'>
          <span className='truncate text-[13px] font-medium'>{name}</span>
          <span className='text-muted-foreground text-xs text-pretty'>
            {inviter} invites you as {ROLE_LABELS[role]}
          </span>
        </div>
        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='sm'
            disabled={isJoining}
            aria-label={`Decline ${name}`}
            onClick={onDecline}
          >
            Decline
          </Button>
          <Button
            size='sm'
            className='rounded-md'
            disabled={isJoining}
            aria-label={`Join ${name}`}
            onClick={onAccept}
          >
            {isJoining && (
              <LoaderCircleIcon className='size-3.5 animate-spin' />
            )}
            Join
          </Button>
        </div>
      </div>
    </Fold>
  );
}

function AccountFooter() {
  return (
    <span className='flex items-center justify-between gap-3 text-start'>
      <span className='flex min-w-0 items-center gap-2'>
        <Avatar seed='Ines Valcourt' className='size-5' />
        <span className='truncate'>ines@fernhollow.example</span>
      </span>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => toast('The sign in screen would open here')}
      >
        <LogOutIcon className='size-3.5' />
        Sign out
      </Button>
    </span>
  );
}

export default function AuthKit26() {
  const [answers, setAnswers] = useState(FIRST_ANSWERS);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const { schedule } = useTimeouts();
  const waiting = INVITATIONS.filter(({ id }) => isOpen(answers[id]));
  const declined = INVITATIONS.filter(({ id }) => answers[id] === 'declined');
  const isBlocked = openingId !== null;

  function answerWith(id: string, answer: Answer) {
    setAnswers((current) => ({ ...current, [id]: answer }));
  }

  function accept(id: string) {
    answerWith(id, 'joining');
    schedule(() => answerWith(id, 'joined'), JOIN_MS);
  }

  function open(organisation: Organisation) {
    setOpeningId(organisation.id);
    schedule(() => {
      setOpeningId(null);
      toast(`${organisation.name} would open here`);
    }, OPEN_MS);
  }

  return (
    <AuthCard footer={<AccountFooter />}>
      <AuthHead title='Choose an organisation'>
        You can switch at any time from the sidebar.
      </AuthHead>
      <div className='flex flex-col gap-4'>
        <Fold open={waiting.length > 0}>
          <p aria-live='polite' className={SECTION_LABEL}>
            {countOf(waiting.length, 'pending invitation')}
          </p>
          {INVITATIONS.map((invitation) => (
            <InvitationRow
              key={invitation.id}
              invitation={invitation}
              answer={answers[invitation.id]}
              onAccept={() => accept(invitation.id)}
              onDecline={() => answerWith(invitation.id, 'declined')}
            />
          ))}
        </Fold>
        {declined.map((invitation) => (
          <div
            key={invitation.id}
            className='text-muted-foreground flex items-center justify-between gap-2 px-2 text-xs'
          >
            <span className='flex min-w-0 items-center gap-2'>
              <MailOpenIcon className='size-4 shrink-0' />
              <span role='status'>
                Invitation from {invitation.name} declined
              </span>
            </span>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => answerWith(invitation.id, 'waiting')}
            >
              Undo
            </Button>
          </div>
        ))}
        <div className='flex flex-col'>
          <p className={SECTION_LABEL}>Your organisations</p>
          {ORGANISATIONS.map((organisation) => (
            <OrganisationChoice
              key={organisation.id}
              organisation={organisation}
              isOpening={openingId === organisation.id}
              isBlocked={isBlocked}
              onOpen={open}
            />
          ))}
          {INVITATIONS.map((invitation) => (
            <Fold
              key={invitation.id}
              open={answers[invitation.id] === 'joined'}
            >
              <OrganisationChoice
                organisation={invitation}
                isNew
                isOpening={openingId === invitation.id}
                isBlocked={isBlocked}
                onOpen={open}
              />
            </Fold>
          ))}
          <button
            type='button'
            disabled={isBlocked}
            onClick={() => toast('The creation form would open here')}
            className={CHOICE}
          >
            <span className='border-border text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg border border-dashed'>
              <PlusIcon className='size-4' />
            </span>
            <span className='text-[13px] font-medium'>
              Create an organisation
            </span>
          </button>
        </div>
      </div>
    </AuthCard>
  );
}
