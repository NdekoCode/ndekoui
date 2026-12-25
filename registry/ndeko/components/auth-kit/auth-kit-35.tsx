'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  CircleCheckIcon,
  CreditCardIcon,
  FolderIcon,
  KeyIcon,
  TriangleAlertIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

import {
  AccountPanel,
  ENTER,
  ICON_TILE,
  PANEL_FOOT,
  RowText,
  glyph,
} from './_parts/account-kit';

const DELETE_MS = 1200;

const PHRASE = 'delete my account';

const HEIRS = ['Oskar Lindqvist-Moreau', 'Priya Sandhill', 'Tomas Reyle'];

const LOSSES = [
  {
    icon: FolderIcon,
    title: '12 private projects',
    line: 'Shared projects stay with their organisation',
  },
  {
    icon: KeyIcon,
    title: '3 passkeys and 2 API keys',
    line: 'Anything that uses these keys stops working',
  },
  {
    icon: CreditCardIcon,
    title: 'Your personal plan',
    line: 'It ends today and nothing more is charged',
  },
];

const DELETE_LABELS: Record<MorphState, string> = {
  idle: 'Delete account',
  busy: 'Deleting',
  done: 'Deleted',
};

type Phase = 'editing' | 'deleting' | 'scheduled';

function morphOf(phase: Phase): MorphState {
  if (phase === 'deleting') {
    return 'busy';
  }
  return 'idle';
}

function hintOf(hasHeir: boolean, isTyped: boolean) {
  if (!hasHeir) {
    return 'Hand over Fernhollow first';
  }
  if (!isTyped) {
    return 'Type the phrase to go on';
  }
  return 'You can change your mind for 14 days';
}

type OwnershipBlockProps = {
  heir: string | null;
  onTransfer: (name: string) => void;
};

function OwnershipBlock({ heir, onTransfer }: OwnershipBlockProps) {
  const [picked, setPicked] = useState<string | null>(null);

  function transfer() {
    if (picked) {
      onTransfer(picked);
    }
  }

  if (heir) {
    return (
      <p
        role='status'
        className={cn(
          'bg-success/10 text-success-foreground mx-4 flex items-center gap-2 rounded-lg p-3 text-pretty sm:mx-5',
          ENTER
        )}
      >
        <CircleCheckIcon className='size-4 shrink-0' />
        {heir} now owns Fernhollow
      </p>
    );
  }

  return (
    <div className='bg-warning/10 mx-4 flex flex-col gap-3 rounded-lg p-3 sm:mx-5'>
      <p className='text-warning-foreground flex items-start gap-2 text-pretty'>
        <TriangleAlertIcon className='mt-px size-4 shrink-0' />
        You are the only owner of Fernhollow. Choose who takes over its 14
        members.
      </p>
      <div className='flex flex-wrap gap-2'>
        <div className='min-w-0 flex-1 basis-48'>
          <Select value={picked} onValueChange={setPicked}>
            <SelectTrigger
              aria-label='New owner'
              className='data-placeholder:text-muted-foreground w-full'
            >
              <SelectValue placeholder='New owner' />
            </SelectTrigger>
            <SelectContent>
              {HEIRS.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant='secondary'
          disabled={picked === null}
          onClick={transfer}
        >
          Hand over
        </Button>
      </div>
    </div>
  );
}

export default function AuthKit35() {
  const [heir, setHeir] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState<Phase>('editing');
  const { schedule } = useTimeouts();
  const hasHeir = heir !== null;
  const isTyped = typed.trim().toLowerCase() === PHRASE;

  function deleteAccount() {
    setPhase('deleting');
    schedule(() => setPhase('scheduled'), DELETE_MS);
  }

  function keep() {
    setTyped('');
    setPhase('editing');
    toast.success('Your account stays');
  }

  if (phase === 'scheduled') {
    return (
      <AccountPanel
        key='scheduled'
        className='max-w-xl'
        title='Your account will be deleted on 6 January'
        line='Until then nothing is lost. After that, nobody can bring it back.'
      >
        <div
          role='status'
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 px-4 pt-2 pb-5 sm:px-5',
            ENTER
          )}
        >
          <p className='text-muted-foreground max-w-72 text-pretty'>
            We sent a reminder to ines@fernhollow.example with a link to stop
            this.
          </p>
          <Button onClick={keep}>Keep my account</Button>
        </div>
      </AccountPanel>
    );
  }

  return (
    <AccountPanel
      key='deletion'
      className='max-w-xl'
      title='Delete your account'
      line='You have 14 days to change your mind, then this is lost'
    >
      <ul className='flex flex-col gap-3 px-4 pt-1 pb-5 sm:px-5'>
        {LOSSES.map(({ icon, title, line }) => (
          <li key={title} className='flex items-center gap-3'>
            <span className={ICON_TILE}>{glyph(icon, 'size-4')}</span>
            <RowText title={title} line={line} />
          </li>
        ))}
      </ul>
      <OwnershipBlock heir={heir} onTransfer={setHeir} />
      <div className='px-4 py-5 sm:px-5'>
        <Field className='gap-1.5'>
          <FieldLabel>
            <span className='text-muted-foreground font-normal'>
              Type <span className='text-foreground font-medium'>{PHRASE}</span>{' '}
              to confirm
            </span>
          </FieldLabel>
          <Input
            autoComplete='off'
            spellCheck={false}
            value={typed}
            onValueChange={setTyped}
          />
        </Field>
      </div>
      <div className={PANEL_FOOT}>
        <span aria-live='polite' className='flex items-center gap-1.5'>
          {!hasHeir && <UsersIcon className='size-3.5' />}
          {hintOf(hasHeir, isTyped)}
        </span>
        <MorphButton
          state={morphOf(phase)}
          labels={DELETE_LABELS}
          variant='destructive'
          disabled={!hasHeir || !isTyped}
          onClick={deleteAccount}
        />
      </div>
    </AccountPanel>
  );
}
