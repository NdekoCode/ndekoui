'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  ChevronsUpDownIcon,
  LoaderCircleIcon,
  LogOutIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import {
  FACE_CHEVRON,
  FACE_TRIGGER,
  Face,
  FaceStage,
  notice,
} from './_parts/face';

type Account = {
  mail: string;
  name: string;
  place: string;
  waiting: number;
};

const ACCOUNTS: Account[] = [
  {
    mail: 'naomi@halden.example',
    name: 'Naomi Adler',
    place: 'Halden',
    waiting: 0,
  },
  {
    mail: 'orders@harbor.example',
    name: 'Harbor Orders',
    place: 'Harbor Freight Co',
    waiting: 7,
  },
  {
    mail: 'naomi@post.example',
    name: 'Naomi A.',
    place: 'Personal',
    waiting: 1,
  },
];

const SWITCH_MS = 700;

const WAITING =
  'bg-primary/10 text-primary-ink rounded-full px-1.5 text-[11px] leading-5 font-medium tabular-nums';

function accountOf(mail: string) {
  const found = ACCOUNTS.find((account) => account.mail === mail);
  return found ?? ACCOUNTS[0];
}

function hintOf(account: Account, isSwitching: boolean) {
  if (isSwitching) {
    return 'Switching account';
  }
  return account.place;
}

type AccountOptionProps = {
  account: Account;
  isCurrent: boolean;
};

function AccountOption({ account, isCurrent }: AccountOptionProps) {
  const hasWaiting = account.waiting > 0 && !isCurrent;

  return (
    <DropdownMenuRadioItem value={account.mail} closeOnClick className='h-11'>
      <Avatar seed={account.name} className='size-7' />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate font-medium'>{account.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {account.mail}
        </span>
      </span>
      {hasWaiting && (
        <span className={WAITING}>
          {account.waiting}
          <span className='sr-only'> waiting</span>
        </span>
      )}
    </DropdownMenuRadioItem>
  );
}

export default function UserMenu04() {
  const [current, setCurrent] = useState(ACCOUNTS[0].mail);
  const [isSwitching, setIsSwitching] = useState(false);
  const { schedule } = useTimeouts();
  const account = accountOf(current);

  function choose(mail: string) {
    setCurrent(mail);
    setIsSwitching(true);
    schedule(() => setIsSwitching(false), SWITCH_MS);
  }

  return (
    <FaceStage>
      <DropdownMenu>
        <DropdownMenuTrigger className={FACE_TRIGGER} disabled={isSwitching}>
          <Face name={account.name} hint={hintOf(account, isSwitching)} />
          {isSwitching && (
            <LoaderCircleIcon className='text-muted-foreground size-3.5 shrink-0 animate-spin' />
          )}
          {!isSwitching && <ChevronsUpDownIcon className={FACE_CHEVRON} />}
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-72'>
          <DropdownMenuLabel>Accounts on this computer</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={current}
            onValueChange={(mail: string) => choose(mail)}
          >
            {ACCOUNTS.map((option) => (
              <AccountOption
                key={option.mail}
                account={option}
                isCurrent={option === account}
              />
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={notice('The sign in screen would open here')}
          >
            <PlusIcon />
            Add an account
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={notice('Every account would be signed out here')}
          >
            <LogOutIcon />
            Sign out of all accounts
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LiveRegion message={`Signed in as ${account.name}`} />
    </FaceStage>
  );
}
