'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { KeyIcon, PlusIcon, Trash2Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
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
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import {
  AccountPanel,
  ENTER,
  ICON_TILE,
  ROW,
  RowText,
} from './_parts/account-kit';

type Access = 'read' | 'write';

const ACCESS_LABEL: Record<Access, string> = {
  read: 'Read',
  write: 'Read and write',
};

const ACCESS_SEGMENTS: Segment<Access>[] = [
  { value: 'read', label: ACCESS_LABEL.read },
  { value: 'write', label: ACCESS_LABEL.write },
];

const ENDINGS = ['t4wq', 'm8zc', 'r2hn', 'v6kd'];

const SECRET_MIDDLE = 'Lk8sPz3VbQn5TyXa';

type ApiKey = {
  id: number;
  name: string;
  ending: string;
  access: Access;
  used: string;
};

const FIRST_KEYS: ApiKey[] = [
  {
    id: 1,
    name: 'Website build',
    ending: '9fbe',
    access: 'read',
    used: 'Last used 4 minutes ago',
  },
  {
    id: 2,
    name: 'Invoice export to the accounting tool',
    ending: 'k3ud',
    access: 'write',
    used: 'Last used on 28 November',
  },
];

function nextIdOf(keys: ApiKey[]) {
  const ids = keys.map((key) => key.id);
  return Math.max(0, ...ids) + 1;
}

function endingOf(id: number) {
  const position = id % ENDINGS.length;
  return ENDINGS[position];
}

function nameProblemOf(name: string, keys: ApiKey[]) {
  const wanted = name.trim().toLowerCase();
  if (wanted === '') {
    return 'Name it after what will use it';
  }
  const isTaken = keys.some((key) => key.name.toLowerCase() === wanted);
  if (isTaken) {
    return 'Another key already has this name';
  }
  return null;
}

type SecretNoteProps = {
  created: ApiKey;
  onDone: () => void;
};

function SecretNote({ created, onDone }: SecretNoteProps) {
  const secret = `hal_${SECRET_MIDDLE}${created.ending}`;

  return (
    <div
      role='status'
      className={cn(
        'bg-success/10 mx-4 mb-4 flex flex-col gap-3 rounded-lg p-3 sm:mx-5',
        ENTER
      )}
    >
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>{created.name} is ready</span>
        <span className='text-muted-foreground text-xs text-pretty'>
          Copy the key now. We keep no readable copy, so it will not be shown
          again.
        </span>
      </div>
      <div className='bg-card hairline-ring ring-border flex h-9 items-center gap-2 rounded-md ps-3 pe-1'>
        <code className='min-w-0 flex-1 truncate font-mono text-xs'>
          {secret}
        </code>
        <CopyButton text={secret} label='Copy the key' />
      </div>
      <Button variant='outline' className='self-start' onClick={onDone}>
        I saved it
      </Button>
    </div>
  );
}

type KeyRowProps = {
  apiKey: ApiKey;
  onRevoke: () => void;
};

function KeyRow({ apiKey, onRevoke }: KeyRowProps) {
  const { name, ending, used, access } = apiKey;

  return (
    <li className={cn(ROW, ENTER)}>
      <span className={ICON_TILE}>
        <KeyIcon />
      </span>
      <RowText title={name} line={`hal_••••${ending}. ${used}`} />
      <Badge variant='secondary' className='hidden sm:inline-flex'>
        {ACCESS_LABEL[access]}
      </Badge>
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground'
        aria-label={`Revoke ${name}`}
        onClick={onRevoke}
      >
        <Trash2Icon className='size-4' />
      </Button>
    </li>
  );
}

export default function AuthKit40() {
  const [keys, setKeys] = useState(FIRST_KEYS);
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [access, setAccess] = useState<Access>('read');
  const [created, setCreated] = useState<ApiKey | null>(null);
  const [target, setTarget] = useState<ApiKey | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const nameField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCreating) {
      nameField.current?.focus();
    }
  }, [isCreating]);

  function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = nameProblemOf(name, keys);
    setNameError(problem);
    if (problem) {
      return;
    }
    const id = nextIdOf(keys);
    const key: ApiKey = {
      id,
      name: name.trim(),
      ending: endingOf(id),
      access,
      used: 'Never used',
    };
    setCreated(key);
    setKeys([key, ...keys]);
    setName('');
    setIsCreating(false);
  }

  function changeName(value: string) {
    setName(value);
    setNameError(null);
  }

  function cancel() {
    changeName('');
    setIsCreating(false);
  }

  function ask(key: ApiKey) {
    setTarget(key);
    setIsAsking(true);
  }

  function revoke(key: ApiKey) {
    setKeys(keys.filter((listed) => listed.id !== key.id));
    if (created?.id === key.id) {
      setCreated(null);
    }
    toast.success(`${key.name} revoked`);
  }

  return (
    <AccountPanel
      className='max-w-2xl'
      title='API keys'
      line='A key acts in your name. Give each tool its own.'
      action={
        !isCreating && (
          <Button className={ENTER} onClick={() => setIsCreating(true)}>
            <PlusIcon />
            Create a key
          </Button>
        )
      }
    >
      <Fold open={isCreating}>
        <form
          noValidate
          onSubmit={create}
          className='bg-foreground/[0.03] mx-4 mb-4 flex flex-col gap-4 rounded-lg p-3 sm:mx-5'
        >
          <Field invalid={nameError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>What is it for</FieldLabel>
            <Input
              ref={nameField}
              autoComplete='off'
              placeholder='Nightly backup'
              value={name}
              onValueChange={changeName}
            />
            <ErrorPresence error={nameError} />
          </Field>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Segments
              value={access}
              segments={ACCESS_SEGMENTS}
              label='Access'
              onValueChange={setAccess}
            />
            <div className='flex gap-1.5'>
              <Button type='button' variant='ghost' onClick={cancel}>
                Cancel
              </Button>
              <Button type='submit'>Create key</Button>
            </div>
          </div>
        </form>
      </Fold>
      {created && (
        <SecretNote created={created} onDone={() => setCreated(null)} />
      )}
      {keys.length === 0 && (
        <p className='bg-foreground/[0.03] text-muted-foreground mx-4 mb-4 rounded-lg px-4 py-8 text-center text-pretty sm:mx-5'>
          No key yet. Nothing outside Halden can act in your name.
        </p>
      )}
      <ul className='hairline-divide-y divide-border flex flex-col pb-1'>
        {keys.map((key) => (
          <KeyRow key={key.id} apiKey={key} onRevoke={() => ask(key)} />
        ))}
      </ul>
      <AlertDialog open={isAsking} onOpenChange={setIsAsking}>
        <AlertDialogContent>
          {target && (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Revoke {target.name}</AlertDialogTitle>
                <AlertDialogDescription>
                  Whatever uses it is refused from now on. A revoked key cannot
                  be restored.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep the key</AlertDialogCancel>
                <AlertDialogAction
                  variant='destructive'
                  onClick={() => revoke(target)}
                >
                  Revoke key
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </AccountPanel>
  );
}
