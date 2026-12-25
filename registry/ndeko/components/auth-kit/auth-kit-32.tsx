'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  FingerprintIcon,
  KeyIcon,
  LoaderCircleIcon,
  PencilIcon,
  PlusIcon,
  SmartphoneIcon,
  Trash2Icon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import {
  AccountPanel,
  ENTER,
  ICON_TILE,
  PANEL_FOOT,
  ROW,
  RowText,
  glyph,
} from './_parts/account-kit';

const WAIT_MS = 1800;

type Passkey = {
  id: number;
  name: string;
  icon: Icon;
  line: string;
};

const FIRST_PASSKEYS: Passkey[] = [
  {
    id: 1,
    name: 'Work laptop',
    icon: FingerprintIcon,
    line: 'Added in March, last used today',
  },
  {
    id: 2,
    name: 'Phone',
    icon: SmartphoneIcon,
    line: 'Added in March, last used on 19 December',
  },
  {
    id: 3,
    name: 'Spare key in the drawer',
    icon: KeyIcon,
    line: 'Added in June, never used',
  },
];

type Mode = 'reading' | 'renaming' | 'removing';

type Focus = {
  id: number | null;
  mode: Mode;
};

const NO_FOCUS: Focus = { id: null, mode: 'reading' };

function newPasskey(id: number): Passkey {
  return {
    id,
    name: `Passkey ${id}`,
    icon: FingerprintIcon,
    line: 'Added just now, never used',
  };
}

function nextIdOf(passkeys: Passkey[]) {
  const ids = passkeys.map((passkey) => passkey.id);
  return Math.max(0, ...ids) + 1;
}

function renamed(passkeys: Passkey[], id: number, name: string) {
  return passkeys.map((passkey) => {
    if (passkey.id === id) {
      return { ...passkey, name };
    }
    return passkey;
  });
}

function modeOf(id: number, focus: Focus): Mode {
  if (focus.id === id) {
    return focus.mode;
  }
  return 'reading';
}

function removalLineOf(count: number) {
  if (count === 1) {
    return 'This is your last one. You will sign in with your password.';
  }
  return 'That device will no longer sign you in.';
}

type RenameFormProps = {
  name: string;
  onSave: (name: string) => void;
  onCancel: () => void;
};

function RenameForm({ name, onSave, onCancel }: RenameFormProps) {
  const [draft, setDraft] = useState(name);
  const nextName = draft.trim();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nextName) {
      onSave(nextName);
    }
  }

  function cancelOnEscape(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={cn('flex min-w-0 flex-1 items-center gap-1.5', ENTER)}
    >
      <Input
        autoFocus
        aria-label={`New name for ${name}`}
        value={draft}
        onValueChange={setDraft}
        onKeyDown={cancelOnEscape}
      />
      <Button type='submit' disabled={nextName === ''}>
        Save
      </Button>
      <Button type='button' variant='ghost' onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}

type PasskeyRowProps = {
  passkey: Passkey;
  mode: Mode;
  count: number;
  onMode: (mode: Mode) => void;
  onRename: (name: string) => void;
  onRemove: () => void;
};

function PasskeyRow({
  passkey,
  mode,
  count,
  onMode,
  onRename,
  onRemove,
}: PasskeyRowProps) {
  const { name, icon, line } = passkey;

  return (
    <li className={cn(ROW, 'flex-wrap sm:flex-nowrap', ENTER)}>
      <span className={ICON_TILE}>{glyph(icon, 'size-4')}</span>
      {mode === 'renaming' && (
        <RenameForm
          name={name}
          onSave={onRename}
          onCancel={() => onMode('reading')}
        />
      )}
      {mode === 'removing' && (
        <>
          <RowText title={`Remove ${name}`} line={removalLineOf(count)} />
          <div className='flex gap-1.5'>
            <Button variant='ghost' onClick={() => onMode('reading')}>
              Keep
            </Button>
            <Button variant='destructive' onClick={onRemove}>
              Remove
            </Button>
          </div>
        </>
      )}
      {mode === 'reading' && (
        <>
          <RowText title={name} line={line} />
          <div className='text-muted-foreground flex'>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label={`Rename ${name}`}
              onClick={() => onMode('renaming')}
            >
              <PencilIcon className='size-4' />
            </Button>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label={`Remove ${name}`}
              onClick={() => onMode('removing')}
            >
              <Trash2Icon className='size-4' />
            </Button>
          </div>
        </>
      )}
    </li>
  );
}

export default function AuthKit32() {
  const [passkeys, setPasskeys] = useState(FIRST_PASSKEYS);
  const [focus, setFocus] = useState(NO_FOCUS);
  const [isWaiting, setIsWaiting] = useState(false);
  const { schedule, clearAll } = useTimeouts();
  const count = passkeys.length;

  function add() {
    const id = nextIdOf(passkeys);
    setIsWaiting(true);
    schedule(() => {
      setPasskeys((current) => [...current, newPasskey(id)]);
      setIsWaiting(false);
      setFocus({ id, mode: 'renaming' });
    }, WAIT_MS);
  }

  function cancel() {
    clearAll();
    setIsWaiting(false);
  }

  function rename(id: number, name: string) {
    setPasskeys((current) => renamed(current, id, name));
    setFocus(NO_FOCUS);
  }

  function remove(id: number) {
    setPasskeys((current) => current.filter((passkey) => passkey.id !== id));
    setFocus(NO_FOCUS);
    toast.success('Passkey removed');
  }

  return (
    <AccountPanel
      className='max-w-xl'
      title='Passkeys'
      line='Sign in with your face, your finger or a key'
    >
      {count === 0 && (
        <div className='bg-foreground/[0.03] mx-4 mb-4 flex flex-col items-center gap-2 rounded-lg px-4 py-8 text-center sm:mx-5'>
          <FingerprintIcon className='text-muted-foreground size-5' />
          <p className='text-muted-foreground max-w-64 text-pretty'>
            No passkey yet. Until you add one, you sign in with your password.
          </p>
        </div>
      )}
      <ul className='hairline-divide-y divide-border flex flex-col'>
        {passkeys.map((passkey) => (
          <PasskeyRow
            key={passkey.id}
            passkey={passkey}
            mode={modeOf(passkey.id, focus)}
            count={count}
            onMode={(mode) => setFocus({ id: passkey.id, mode })}
            onRename={(name) => rename(passkey.id, name)}
            onRemove={() => remove(passkey.id)}
          />
        ))}
      </ul>
      <div className={PANEL_FOOT}>
        <span aria-live='polite'>
          {isWaiting && 'Follow the prompt of your browser'}
          {!isWaiting && countOf(count, 'passkey')}
        </span>
        <div className='flex gap-1.5'>
          {isWaiting && (
            <Button variant='ghost' onClick={cancel}>
              Cancel
            </Button>
          )}
          <Button disabled={isWaiting} onClick={add}>
            {isWaiting && (
              <>
                <LoaderCircleIcon className='animate-spin' />
                Waiting for your device
              </>
            )}
            {!isWaiting && (
              <>
                <PlusIcon />
                Add a passkey
              </>
            )}
          </Button>
        </div>
      </div>
    </AccountPanel>
  );
}
