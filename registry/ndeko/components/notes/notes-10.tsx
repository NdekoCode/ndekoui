'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';

import {
  ChevronDownIcon,
  GlobeIcon,
  LinkIcon,
  LockIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';
import { Switch } from '@/registry/ndeko/ui/switch';

import { CARD, ENTER } from './_parts/library';

const SHARE_LINK = 'https://notes.example/s/garden-plan';

const ROLE_BUTTON =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/25 flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-3.5';

const GLYPH =
  'bg-foreground/5 text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4';

const ROLES = ['Can edit', 'Can comment', 'Can view'] as const;

type Role = (typeof ROLES)[number];

type Member = {
  name: string;
  email: string;
  role: Role;
  isPending?: boolean;
};

const FIRST_MEMBERS: readonly Member[] = [
  { name: 'Ilan Brandt', email: 'ilan@garden.example', role: 'Can edit' },
  { name: 'Noor Haddad', email: 'noor@garden.example', role: 'Can comment' },
];

function inviteProblemOf(email: string, members: readonly Member[]) {
  const at = email.indexOf('@');
  if (at === -1) {
    return 'Enter an email address, like mira@garden.example';
  }
  const domain = email.slice(at + 1);
  const hasDot = domain.includes('.') && !domain.endsWith('.');
  const isComplete = at > 0 && hasDot;
  if (!isComplete) {
    return 'The end of this address is missing';
  }
  if (members.some((member) => member.email === email)) {
    return 'This person already has access';
  }
  return '';
}

function accessHintOf(isPublic: boolean) {
  if (isPublic) {
    return 'Anyone with the link can view';
  }
  return 'Only the people above can open the note';
}

type RoleMenuProps = {
  role: Role;
  label: string;
  onChange: (role: Role) => void;
  onRemove?: () => void;
};

function RoleMenu({ role, label, onChange, onRemove }: RoleMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={ROLE_BUTTON} aria-label={label}>
        {role}
        <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup
          value={role}
          onValueChange={(next: Role) => onChange(next)}
        >
          {ROLES.map((choice) => (
            <DropdownMenuRadioItem key={choice} value={choice} closeOnClick>
              {choice}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {onRemove && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive' onClick={onRemove}>
              Remove access
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type MemberRowProps = {
  member: Member;
  onRoleChange: (role: Role) => void;
  onRemove: () => void;
};

function MemberRow({ member, onRoleChange, onRemove }: MemberRowProps) {
  return (
    <li className={cn(ENTER, 'flex items-center gap-2.5 py-1')}>
      <Avatar seed={member.name} className='size-8' />
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{member.name}</span>
        {member.isPending && (
          <Badge variant='secondary' className='w-fit'>
            Invited
          </Badge>
        )}
        {!member.isPending && (
          <span className='text-muted-foreground truncate text-xs'>
            {member.email}
          </span>
        )}
      </div>
      <RoleMenu
        role={member.role}
        label={`Role of ${member.name}`}
        onChange={onRoleChange}
        onRemove={onRemove}
      />
    </li>
  );
}

export default function Notes10() {
  const problemId = useId();
  const [members, setMembers] = useState(FIRST_MEMBERS);
  const [email, setEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('Can view');
  const [problem, setProblem] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  function changeEmail(text: string) {
    setEmail(text);
    setProblem('');
  }

  function invite(event: React.FormEvent) {
    event.preventDefault();
    const typed = email.trim().toLowerCase();
    const found = inviteProblemOf(typed, members);
    setProblem(found);
    if (found) {
      return;
    }
    const invited: Member = {
      name: typed,
      email: typed,
      role: inviteRole,
      isPending: true,
    };
    setMembers([...members, invited]);
    setEmail('');
    toast.success('Invitation ready to send');
  }

  function changeRole(target: Member, role: Role) {
    const next = members.map((member) => {
      if (member !== target) {
        return member;
      }
      return { ...member, role };
    });
    setMembers(next);
  }

  function remove(target: Member) {
    setMembers(members.filter((member) => member !== target));
    toast(`${target.name} no longer has access`, {
      action: {
        label: 'Undo',
        onClick: () => setMembers((current) => [...current, target]),
      },
    });
  }

  return (
    <section
      aria-label='Share the note'
      className={cn(CARD, 'flex w-full max-w-md min-w-0 flex-col gap-4 p-4')}
    >
      <div className='flex flex-col gap-0.5'>
        <h3 className='text-sm font-medium'>{'Share "Garden plan"'}</h3>
        <p className='text-muted-foreground text-xs'>
          People get the role you pick here.
        </p>
      </div>
      <form onSubmit={invite} className='flex flex-col gap-1.5'>
        <div className='flex gap-2'>
          <div className='relative min-w-0 flex-1'>
            <Input
              className='pr-28'
              type='text'
              inputMode='email'
              placeholder='Email address'
              aria-label='Email address'
              aria-invalid={problem !== ''}
              aria-describedby={problemId}
              value={email}
              onValueChange={changeEmail}
            />
            <div className='absolute top-1/2 right-1 -translate-y-1/2'>
              <RoleMenu
                role={inviteRole}
                label='Role of the new person'
                onChange={setInviteRole}
              />
            </div>
          </div>
          <Button type='submit' disabled={email.trim() === ''}>
            Invite
          </Button>
        </div>
        <p
          id={problemId}
          role='alert'
          className='text-destructive-ink text-xs empty:hidden'
        >
          {problem}
        </p>
      </form>
      <ul className='flex flex-col gap-1'>
        <li className='flex items-center gap-2.5 py-1'>
          <Avatar seed='Mira Solberg' className='size-8' />
          <div className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-[13px] font-medium'>
              Mira Solberg (you)
            </span>
            <span className='text-muted-foreground truncate text-xs'>
              mira@garden.example
            </span>
          </div>
          <span className='text-muted-foreground px-2 text-xs'>Owner</span>
        </li>
        {members.map((member) => (
          <MemberRow
            key={member.email}
            member={member}
            onRoleChange={(role) => changeRole(member, role)}
            onRemove={() => remove(member)}
          />
        ))}
      </ul>
      <div className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3'>
        <label className='flex cursor-pointer items-center gap-2.5'>
          <span className={GLYPH}>
            {isPublic && <GlobeIcon />}
            {!isPublic && <LockIcon />}
          </span>
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='text-[13px] font-medium'>Share by link</span>
            <span className='text-muted-foreground text-xs text-pretty'>
              {accessHintOf(isPublic)}
            </span>
          </span>
          <Switch checked={isPublic} onCheckedChange={setIsPublic} />
        </label>
        {isPublic && (
          <div
            className={cn(
              ENTER,
              'bg-card hairline-ring ring-border flex h-8 items-center gap-2 rounded-md pr-1 pl-2.5'
            )}
          >
            <LinkIcon className='text-muted-foreground size-3.5 shrink-0' />
            <span className='min-w-0 flex-1 truncate text-xs'>
              {SHARE_LINK}
            </span>
            <CopyButton text={SHARE_LINK} label='Copy the link' />
          </div>
        )}
      </div>
      <p className='text-muted-foreground text-xs'>
        Fictional people and link.
      </p>
    </section>
  );
}
