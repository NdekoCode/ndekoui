'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { Trash2Icon, UsersIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import { ChoiceSelect } from './choice-select';
import type { Console } from './console';
import {
  ALL_ROLES,
  OWNER,
  ROLES,
  ROLE_FILTERS,
  inviteProblemOf,
  shownMembers,
  type Member,
} from './data';
import { Panel, PanelRow, RowPanel, SearchBox } from './panel';
import { TextField, useField, usePageFocus } from './parts';
import { emailProblemOf } from './rules';

type MembersPageProps = {
  console: Console;
};

function InviteForm({ console }: MembersPageProps) {
  const [role, setRole] = useState(ROLES[1]);
  const email = useField();
  const { focusProblem } = usePageFocus();

  function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.value.trim();
    const shapeProblem = emailProblemOf(address);
    const problem = shapeProblem ?? inviteProblemOf(console.members, address);
    if (problem !== null) {
      email.setError(problem);
      focusProblem();
      return;
    }
    console.invite(address, role);
    email.change('');
    toast.success('Invitation sent');
  }

  return (
    <Panel>
      <form
        noValidate
        onSubmit={invite}
        className='flex flex-wrap items-start gap-3'
      >
        <div className='min-w-0 flex-1 basis-56'>
          <TextField
            label='Invite by email'
            type='email'
            placeholder='name@company.com'
            field={email}
          />
        </div>
        <div className='flex gap-2 max-sm:w-full sm:pt-6.5'>
          <ChoiceSelect
            label='Role of the invited person'
            options={ROLES}
            value={role}
            onChange={setRole}
            className='min-w-28'
          />
          <Button type='submit'>Send invitation</Button>
        </div>
      </form>
    </Panel>
  );
}

type MemberRowProps = {
  console: Console;
  member: Member;
};

function MemberRow({ console, member }: MemberRowProps) {
  const isOwner = member.role === OWNER;

  return (
    <PanelRow
      lead={<Avatar seed={member.name} className='size-9' />}
      title={member.name}
      line={member.email}
      badge={member.isPending && <Badge variant='info'>Invited</Badge>}
    >
      {isOwner && <Badge variant='secondary'>Owner</Badge>}
      {!isOwner && (
        <div className='flex items-center gap-1'>
          <ChoiceSelect
            label={`Role of ${member.name}`}
            options={ROLES}
            value={member.role}
            onChange={(role) => console.changeRole(member.id, role)}
            className='min-w-28'
          />
          <Button
            variant='ghost'
            size='icon'
            aria-label={`Remove ${member.name}`}
            onClick={() =>
              console.askAbout({ kind: 'remove-member', id: member.id })
            }
          >
            <Trash2Icon />
          </Button>
        </div>
      )}
    </PanelRow>
  );
}

export function MembersPage({ console }: MembersPageProps) {
  const [text, setText] = useState('');
  const [role, setRole] = useState(ALL_ROLES);
  const { focusTitle } = usePageFocus();
  const shown = shownMembers(console.members, text, role);
  const isEmpty = shown.length === 0;

  function clearFilters() {
    setText('');
    setRole(ALL_ROLES);
    focusTitle();
  }

  return (
    <>
      <InviteForm console={console} />
      <div className='flex flex-wrap gap-2'>
        <SearchBox label='Search people' value={text} onValueChange={setText} />
        <div className='w-32 shrink-0'>
          <ChoiceSelect
            label='Filter by role'
            options={ROLE_FILTERS}
            value={role}
            onChange={setRole}
          />
        </div>
      </div>
      {isEmpty && (
        <EmptyState
          title='Nobody matches'
          description='Try another name or role.'
          icon={<UsersIcon />}
        >
          <Button variant='outline' onClick={clearFilters}>
            Clear the filters
          </Button>
        </EmptyState>
      )}
      {!isEmpty && (
        <RowPanel label='Members'>
          {shown.map((member) => (
            <MemberRow key={member.id} console={console} member={member} />
          ))}
        </RowPanel>
      )}
    </>
  );
}
