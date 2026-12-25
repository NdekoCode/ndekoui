'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  BellIcon,
  CheckIcon,
  CircleCheckIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Progress } from '@/registry/ndeko/ui/progress';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';

import {
  AccountPanel,
  ENTER,
  PANEL_FOOT,
  ROW,
  RowText,
} from './_parts/account-kit';

const MEMBERS = 14;

type Grace = '7' | '14' | '30';

const GRACES: Segment<Grace>[] = [
  { value: '7', label: '7 days' },
  { value: '14', label: '14 days' },
  { value: '30', label: '30 days' },
];

const MISSING = [
  {
    name: 'Oskar Lindqvist-Moreau',
    line: 'Admin, signs in with a password only',
  },
  { name: 'Tomas Reyle', line: 'Viewer, signs in with a password only' },
  {
    name: 'Amara Dunfield',
    line: 'Member, started the set-up and did not finish',
  },
  { name: 'Juno Hask', line: 'Viewer, has not signed in yet' },
];

const MISSING_NAMES = MISSING.map((person) => person.name);

const PROTECTED = MEMBERS - MISSING.length;

function consequenceOf(isRequired: boolean, grace: Grace) {
  if (isRequired) {
    return `Without it after ${grace} days, a member can only open the set-up screen`;
  }
  return 'Members choose for themselves, nobody is blocked';
}

function remindLineOf(waiting: number) {
  if (waiting === 0) {
    return 'Everyone here has been reminded';
  }
  return countOf(waiting, 'person to remind', 'people to remind');
}

type MissingRowProps = {
  name: string;
  line: string;
  isReminded: boolean;
  onRemind: () => void;
};

function MissingRow({ name, line, isReminded, onRemind }: MissingRowProps) {
  return (
    <li className={ROW}>
      <Avatar seed={name} className='size-8 shrink-0' />
      <RowText title={name} line={line} />
      {isReminded && (
        <span
          role='status'
          className={cn(
            'text-success-foreground flex h-7 items-center gap-1.5 text-xs',
            ENTER
          )}
        >
          <CheckIcon className='size-3.5' />
          Reminded
        </span>
      )}
      {!isReminded && (
        <Button
          variant='outline'
          size='sm'
          className='rounded-md'
          aria-label={`Remind ${name}`}
          onClick={onRemind}
        >
          Remind
        </Button>
      )}
    </li>
  );
}

export default function AuthKit43() {
  const [isRequired, setIsRequired] = useState(true);
  const [grace, setGrace] = useState<Grace>('14');
  const [remindedNames, setRemindedNames] = useState<string[]>([]);
  const waiting = MISSING.length - remindedNames.length;

  function remindAll() {
    setRemindedNames(MISSING_NAMES);
    toast.success('Reminders sent');
  }

  return (
    <AccountPanel
      className='max-w-xl'
      title='Two-factor sign in'
      line='A code or a passkey on top of the password, for all of Fernhollow'
      action={
        <Switch
          aria-label='Require two-factor sign in'
          checked={isRequired}
          onCheckedChange={setIsRequired}
        />
      }
    >
      <div className='flex flex-col px-4 pb-4 sm:px-5'>
        <p aria-live='polite' className='text-muted-foreground text-pretty'>
          {consequenceOf(isRequired, grace)}
        </p>
        <Fold open={isRequired}>
          <div className='flex flex-wrap items-center justify-between gap-2 pt-3'>
            <span className='font-medium'>Time to set it up</span>
            <Segments
              value={grace}
              segments={GRACES}
              label='Time to set it up'
              onValueChange={setGrace}
            />
          </div>
        </Fold>
      </div>
      <div className='bg-foreground/[0.03] mx-4 mb-3 flex flex-col gap-2.5 rounded-lg p-3 sm:mx-5'>
        <p className='flex items-center gap-2'>
          <CircleCheckIcon className='text-success-foreground size-4 shrink-0' />
          <span className='tabular-nums'>
            {PROTECTED} of {MEMBERS} members are set up
          </span>
        </p>
        <Progress
          aria-label='Members with two-factor sign in'
          value={PROTECTED}
          max={MEMBERS}
        />
      </div>
      <h3 className='text-muted-foreground px-4 pt-1 text-xs font-medium sm:px-5'>
        Still missing it
      </h3>
      <ul className='hairline-divide-y divide-border flex flex-col'>
        {MISSING.map(({ name, line }) => (
          <MissingRow
            key={name}
            name={name}
            line={line}
            isReminded={remindedNames.includes(name)}
            onRemind={() => setRemindedNames([...remindedNames, name])}
          />
        ))}
      </ul>
      <div className={PANEL_FOOT}>
        <span aria-live='polite' className='tabular-nums'>
          {remindLineOf(waiting)}
        </span>
        <Button
          variant='secondary'
          size='sm'
          className='rounded-md'
          disabled={waiting === 0}
          onClick={remindAll}
        >
          <BellIcon className='size-3.5' />
          Remind everyone
        </Button>
      </div>
    </AccountPanel>
  );
}
