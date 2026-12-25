'use client';

import { SearchIcon, UserMinusIcon } from '@/registry/ndeko/lib/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceMenu } from './choice-menu';
import {
  askToRemove,
  changeRole,
  clearFilters,
  FILTER_CHOICES,
  isLastOwner,
  keepMember,
  removeMember,
  ROLE_CHOICES,
  shownMembersOf,
  type Member,
  type Role,
  type TeamProps,
} from './model';

type MemberRowProps = {
  member: Member;
  isOnlyOwner: boolean;
  onRoleChange: (role: Role) => void;
  onRemove: () => void;
};

function MemberRow({
  member,
  isOnlyOwner,
  onRoleChange,
  onRemove,
}: MemberRowProps) {
  return (
    <li className='flex items-center gap-3 py-2.5'>
      <Avatar seed={member.name} className='size-9' />
      <div className='min-w-0 flex-1'>
        <p className='flex items-center gap-1.5 text-[13px] font-medium'>
          <span className='truncate'>{member.name}</span>
          {member.isYou && <Badge variant='secondary'>You</Badge>}
        </p>
        <p className='text-muted-foreground truncate text-xs'>{member.email}</p>
      </div>
      <p className='text-muted-foreground hidden w-24 shrink-0 text-xs @2xl:block'>
        {member.seen}
      </p>
      {isOnlyOwner && (
        <p className='text-muted-foreground shrink-0 px-2 text-right text-xs @2xl:w-34'>
          Only owner
        </p>
      )}
      {!isOnlyOwner && (
        <>
          <ChoiceMenu
            label={`Role of ${member.name}`}
            value={member.role}
            choices={ROLE_CHOICES}
            onChange={onRoleChange}
            className='w-24 shrink-0'
          />
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label={`Remove ${member.name}`}
            onClick={onRemove}
          >
            <UserMinusIcon />
          </Button>
        </>
      )}
    </li>
  );
}

export function RemoveDialog({ team, setTeam }: TeamProps) {
  return (
    <AlertDialog
      open={team.leaving !== null}
      onOpenChange={() => setTeam(keepMember)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{`Remove ${team.leavingName}`}</AlertDialogTitle>
          <AlertDialogDescription>
            Their work stays here. They need a new invitation to come back.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep them</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={() => setTeam(removeMember)}
          >
            <UserMinusIcon />
            Remove member
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function MemberList({ team, setTeam }: TeamProps) {
  const shown = shownMembersOf(team);
  const isEmpty = shown.length === 0;

  return (
    <>
      <div className='flex gap-2'>
        <div className='relative min-w-0 flex-1'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            aria-label='Search a member'
            placeholder='Search a member'
            value={team.query}
            onValueChange={(query) => setTeam((now) => ({ ...now, query }))}
            className='pl-8'
          />
        </div>
        <ChoiceMenu
          label='Shown roles'
          value={team.filter}
          choices={FILTER_CHOICES}
          onChange={(filter) => setTeam((now) => ({ ...now, filter }))}
          className='w-28 @lg:w-32'
        />
      </div>
      {isEmpty && (
        <EmptyState
          title='No member matches'
          description='Try another name or show every role.'
        >
          <Button variant='outline' onClick={() => setTeam(clearFilters)}>
            Show everyone
          </Button>
        </EmptyState>
      )}
      {!isEmpty && (
        <ul className='flex flex-col'>
          {shown.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isOnlyOwner={isLastOwner(team, member)}
              onRoleChange={(role) =>
                setTeam((now) => changeRole(now, member, role))
              }
              onRemove={() => setTeam((now) => askToRemove(now, member))}
            />
          ))}
        </ul>
      )}
    </>
  );
}
