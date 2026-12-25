'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  EllipsisIcon,
  LinkIcon,
  SearchIcon,
  SendIcon,
  UserMinusIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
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
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/ndeko/ui/table';

import { AccountPanel, RoleSelect, type OrgRole } from './_parts/account-kit';

const PERSON_CELL = 'w-full max-w-0 py-2.5 ps-4 sm:ps-5';

const SEEN_CELL =
  'text-muted-foreground hidden text-xs whitespace-nowrap sm:table-cell';

type Group = 'all' | 'active' | 'pending';

const GROUPS: Segment<Group>[] = [
  { value: 'all', label: 'Everyone' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
];

type Member = {
  name: string;
  email: string;
  role: OrgRole;
  seen: string;
  isPending: boolean;
};

const MEMBERS: Member[] = [
  {
    name: 'Ines Valcourt',
    email: 'ines@fernhollow.example',
    role: 'owner',
    seen: 'Now',
    isPending: false,
  },
  {
    name: 'Oskar Lindqvist-Moreau',
    email: 'oskar.lindqvist-moreau@fernhollow.example',
    role: 'admin',
    seen: '2 hours ago',
    isPending: false,
  },
  {
    name: 'Priya Sandhill',
    email: 'priya@fernhollow.example',
    role: 'member',
    seen: 'Yesterday',
    isPending: false,
  },
  {
    name: 'Tomas Reyle',
    email: 'tomas@fernhollow.example',
    role: 'viewer',
    seen: '12 December',
    isPending: false,
  },
  {
    name: 'Amara Dunfield',
    email: 'amara@fernhollow.example',
    role: 'member',
    seen: 'Invited 3 days ago',
    isPending: true,
  },
  {
    name: 'Juno Hask',
    email: 'juno.hask@quillmoor.example',
    role: 'viewer',
    seen: 'Invited today',
    isPending: true,
  },
];

function isInGroup(member: Member, group: Group) {
  if (group === 'active') {
    return !member.isPending;
  }
  if (group === 'pending') {
    return member.isPending;
  }
  return true;
}

function isNamed(member: Member, search: string) {
  const query = search.trim().toLowerCase();
  const name = member.name.toLowerCase();
  return name.includes(query) || member.email.includes(query);
}

function summaryOf(members: Member[]) {
  const pending = members.filter((member) => member.isPending).length;
  const active = members.length - pending;
  const people = countOf(active, 'member');
  const invitations = countOf(pending, 'pending invitation');
  return `${people}, ${invitations}`;
}

type RemovalWords = {
  title: string;
  line: string;
  action: string;
  done: string;
};

function removalWordsOf({ name, isPending }: Member): RemovalWords {
  if (isPending) {
    return {
      title: `Withdraw the invitation of ${name}`,
      line: 'The link in their email stops working. You can invite them again later.',
      action: 'Withdraw invitation',
      done: `Invitation of ${name} withdrawn`,
    };
  }
  return {
    title: `Remove ${name}`,
    line: 'They lose access right away. Their projects stay with the organisation.',
    action: 'Remove member',
    done: `${name} removed`,
  };
}

type MemberRowProps = {
  member: Member;
  onRole: (role: OrgRole) => void;
  onRemove: () => void;
};

function MemberRow({ member, onRole, onRemove }: MemberRowProps) {
  const { name, email, role, seen, isPending } = member;
  const isOwner = role === 'owner';
  const words = removalWordsOf(member);

  return (
    <TableRow>
      <TableCell className={PERSON_CELL}>
        <div className='flex min-w-0 items-center gap-3'>
          <Avatar seed={name} className='size-8 shrink-0' />
          <div className='flex min-w-0 flex-col gap-0.5'>
            <span className='flex min-w-0 items-center gap-1.5'>
              <span className='truncate text-[13px] font-medium'>{name}</span>
              {isPending && <Badge variant='warning'>Pending</Badge>}
            </span>
            <span className='text-muted-foreground truncate text-xs'>
              {email}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell className={SEEN_CELL}>{seen}</TableCell>
      <TableCell className='text-end'>
        {isOwner && (
          <span className='text-muted-foreground px-2 text-[13px]'>Owner</span>
        )}
        {!isOwner && (
          <RoleSelect
            value={role}
            label={`Role of ${name}`}
            onValueChange={onRole}
          />
        )}
      </TableCell>
      <TableCell className='pe-3 text-end sm:pe-4'>
        <DropdownMenu disabled={isOwner}>
          <DropdownMenuTrigger
            disabled={isOwner}
            aria-label={`Actions for ${name}`}
            className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
          >
            <EllipsisIcon className='size-4' />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-48'>
            {isPending && (
              <DropdownMenuItem
                onClick={() =>
                  toast.success(`Invitation sent again to ${name}`)
                }
              >
                <SendIcon />
                Send again
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={() => toast('The profile link would be copied')}
            >
              <LinkIcon />
              Copy profile link
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive' onClick={onRemove}>
              <UserMinusIcon />
              {words.action}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

type RemovalContentProps = {
  member: Member;
  onConfirm: () => void;
};

function RemovalContent({ member, onConfirm }: RemovalContentProps) {
  const words = removalWordsOf(member);

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{words.title}</AlertDialogTitle>
        <AlertDialogDescription>{words.line}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep</AlertDialogCancel>
        <AlertDialogAction variant='destructive' onClick={onConfirm}>
          {words.action}
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  );
}

export default function AuthKit29() {
  const [people, setPeople] = useState(MEMBERS);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState<Group>('all');
  const [target, setTarget] = useState<Member | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const inGroup = people.filter((member) => isInGroup(member, group));
  const shown = inGroup.filter((member) => isNamed(member, search));
  const isEmpty = shown.length === 0;

  function ask(member: Member) {
    setTarget(member);
    setIsAsking(true);
  }

  function remove(member: Member) {
    setPeople(people.filter((person) => person.email !== member.email));
    toast.success(removalWordsOf(member).done);
  }

  function changeRole(email: string, role: OrgRole) {
    const next = people.map((person) => {
      if (person.email === email) {
        return { ...person, role };
      }
      return person;
    });
    setPeople(next);
  }

  function clear() {
    setSearch('');
    setGroup('all');
  }

  return (
    <AccountPanel
      className='max-w-3xl'
      title='Members'
      line={summaryOf(people)}
    >
      <div className='flex flex-wrap items-center gap-2 px-4 pb-3 sm:px-5'>
        <div className='relative min-w-0 flex-1 basis-52'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute inset-y-0 start-2.5 my-auto size-4' />
          <Input
            type='search'
            aria-label='Search members'
            placeholder='Search by name or email'
            value={search}
            onValueChange={setSearch}
            className='ps-8'
          />
        </div>
        <Segments
          value={group}
          segments={GROUPS}
          label='Show'
          onValueChange={setGroup}
        />
      </div>
      {isEmpty && (
        <div
          role='status'
          className='bg-foreground/[0.03] mx-4 mb-4 flex flex-col items-center gap-3 rounded-lg px-4 py-10 text-center sm:mx-5'
        >
          <p className='text-muted-foreground text-pretty'>
            Nobody matches this search.
          </p>
          <Button variant='outline' onClick={clear}>
            Show everyone
          </Button>
        </div>
      )}
      {!isEmpty && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='ps-4 sm:ps-5'>Person</TableHead>
              <TableHead className='hidden sm:table-cell'>Last seen</TableHead>
              <TableHead className='pe-4 text-end'>Role</TableHead>
              <TableHead>
                <span className='sr-only'>Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((member) => (
              <MemberRow
                key={member.email}
                member={member}
                onRole={(role) => changeRole(member.email, role)}
                onRemove={() => ask(member)}
              />
            ))}
          </TableBody>
        </Table>
      )}
      <AlertDialog open={isAsking} onOpenChange={setIsAsking}>
        <AlertDialogContent>
          {target && (
            <RemovalContent member={target} onConfirm={() => remove(target)} />
          )}
        </AlertDialogContent>
      </AlertDialog>
    </AccountPanel>
  );
}
