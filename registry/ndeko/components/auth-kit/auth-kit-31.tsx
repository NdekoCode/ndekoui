'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import type { BrandSlug } from '@/registry/ndeko/lib/brand-logos';
import { EllipsisIcon, PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { BrandTile } from '@/registry/ndeko/ui/brand-tile';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/registry/ndeko/ui/tabs';

import { ENTER, ROW, RowText, emailProblemOf } from './_parts/account-kit';

const PANEL =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col overflow-hidden rounded-xl text-[13px] shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const SECTION = 'flex flex-col gap-4 px-4 py-5 sm:px-5';

const LIST = 'hairline-divide-y divide-border flex flex-col';

const FIRST_NAME = 'Ines Valcourt';

const FIRST_TITLE = 'Product designer';

type Address = {
  email: string;
  isPrimary: boolean;
  isVerified: boolean;
};

const FIRST_ADDRESSES: Address[] = [
  { email: 'ines@fernhollow.example', isPrimary: true, isVerified: true },
  {
    email: 'ines.valcourt@postbox.example',
    isPrimary: false,
    isVerified: true,
  },
  { email: 'hello@inesdraws.example', isPrimary: false, isVerified: false },
];

type Account = {
  brand: BrandSlug;
  name: string;
  handle: string;
  isConnected: boolean;
};

const ACCOUNTS: Account[] = [
  {
    brand: 'google',
    name: 'Google',
    handle: 'ines@fernhollow.example',
    isConnected: true,
  },
  {
    brand: 'github',
    name: 'GitHub',
    handle: 'ines-valcourt',
    isConnected: true,
  },
  {
    brand: 'figma',
    name: 'Figma',
    handle: 'Ines Valcourt',
    isConnected: false,
  },
];

function addressLineOf({ isPrimary, isVerified }: Address) {
  if (isPrimary) {
    return 'Sign in and every notification';
  }
  if (isVerified) {
    return 'Sign in only';
  }
  return 'Open the link we sent to use it';
}

function newEmailProblemOf(email: string, addresses: Address[]) {
  const problem = emailProblemOf(email);
  if (problem) {
    return problem;
  }
  const wanted = email.trim().toLowerCase();
  const isListed = addresses.some((address) => address.email === wanted);
  if (isListed) {
    return 'This email is already on your account';
  }
  return null;
}

function accountLineOf(account: Account, isConnected: boolean) {
  if (isConnected) {
    return account.handle;
  }
  return 'Not connected';
}

function connectActionOf(isConnected: boolean) {
  if (isConnected) {
    return 'Disconnect';
  }
  return 'Connect';
}

type ProfileSectionProps = {
  savedName: string;
  onSaveName: (name: string) => void;
};

function ProfileSection({ savedName, onSaveName }: ProfileSectionProps) {
  const [savedTitle, setSavedTitle] = useState(FIRST_TITLE);
  const [name, setName] = useState(savedName);
  const [title, setTitle] = useState(savedTitle);
  const hasChanges = name !== savedName || title !== savedTitle;
  const isNameless = name.trim() === '';

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isNameless) {
      return;
    }
    onSaveName(name);
    setSavedTitle(title);
    toast.success('Profile saved');
  }

  function discard() {
    setName(savedName);
    setTitle(savedTitle);
  }

  return (
    <form noValidate onSubmit={save} className={SECTION}>
      <div className='grid gap-4 sm:grid-cols-2'>
        <Field invalid={isNameless} className='gap-1.5'>
          <FieldLabel>Full name</FieldLabel>
          <Input autoComplete='name' value={name} onValueChange={setName} />
        </Field>
        <Field className='gap-1.5'>
          <FieldLabel>Job title</FieldLabel>
          <Input
            autoComplete='organization-title'
            value={title}
            onValueChange={setTitle}
          />
        </Field>
      </div>
      <div className='flex items-center justify-between gap-3'>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs text-pretty'
        >
          {isNameless && (
            <span className='text-destructive-ink'>
              Your name cannot be empty
            </span>
          )}
          {!isNameless && 'Everyone in your organisations sees this'}
        </p>
        <div className='flex shrink-0 gap-1.5'>
          {hasChanges && (
            <Button
              type='button'
              variant='ghost'
              className={ENTER}
              onClick={discard}
            >
              Discard
            </Button>
          )}
          <Button type='submit' disabled={!hasChanges || isNameless}>
            Save
          </Button>
        </div>
      </div>
    </form>
  );
}

type AddressRowProps = {
  address: Address;
  onVerify: () => void;
  onPrimary: () => void;
  onRemove: () => void;
};

function AddressRow({
  address,
  onVerify,
  onPrimary,
  onRemove,
}: AddressRowProps) {
  const { email, isPrimary, isVerified } = address;

  return (
    <li className={cn(ROW, ENTER)}>
      <RowText title={email} line={addressLineOf(address)} />
      {isPrimary && <Badge>Primary</Badge>}
      {!isVerified && <Badge variant='warning'>Unverified</Badge>}
      <DropdownMenu disabled={isPrimary}>
        <DropdownMenuTrigger
          disabled={isPrimary}
          aria-label={`Actions for ${email}`}
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <EllipsisIcon className='size-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-48'>
          {isVerified && (
            <DropdownMenuItem onClick={onPrimary}>
              Make primary
            </DropdownMenuItem>
          )}
          {!isVerified && (
            <DropdownMenuItem onClick={onVerify}>
              I opened the link
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant='destructive' onClick={onRemove}>
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

function EmailSection() {
  const [addresses, setAddresses] = useState(FIRST_ADDRESSES);
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = newEmailProblemOf(draft, addresses);
    setError(problem);
    if (problem) {
      return;
    }
    const email = draft.trim().toLowerCase();
    setAddresses([
      ...addresses,
      { email, isPrimary: false, isVerified: false },
    ]);
    setDraft('');
    setIsAdding(false);
    toast.success('Check that inbox for a link');
  }

  function toggle() {
    setDraft('');
    setError(null);
    setIsAdding(!isAdding);
  }

  function changeDraft(value: string) {
    setDraft(value);
    setError(null);
  }

  function verify(email: string) {
    const next = addresses.map((address) => {
      if (address.email === email) {
        return { ...address, isVerified: true };
      }
      return address;
    });
    setAddresses(next);
  }

  function makePrimary(email: string) {
    const next = addresses.map((address) => ({
      ...address,
      isPrimary: address.email === email,
    }));
    setAddresses(next);
  }

  function remove(email: string) {
    setAddresses(addresses.filter((address) => address.email !== email));
  }

  return (
    <>
      <ul className={LIST}>
        {addresses.map((address) => (
          <AddressRow
            key={address.email}
            address={address}
            onVerify={() => verify(address.email)}
            onPrimary={() => makePrimary(address.email)}
            onRemove={() => remove(address.email)}
          />
        ))}
      </ul>
      <Fold open={isAdding}>
        <form
          noValidate
          onSubmit={add}
          className='flex items-start gap-2 px-4 pt-3 sm:px-5'
        >
          <Field invalid={error !== null} className='min-w-0 flex-1 gap-0'>
            <Input
              type='email'
              aria-label='New email'
              placeholder='name@company.com'
              value={draft}
              onValueChange={changeDraft}
            />
            <ErrorPresence error={error} />
          </Field>
          <Button type='submit'>Add email</Button>
        </form>
      </Fold>
      <div className='px-3 py-3 sm:px-4'>
        <Button variant='ghost' aria-expanded={isAdding} onClick={toggle}>
          {isAdding && (
            <>
              <XIcon />
              Cancel
            </>
          )}
          {!isAdding && (
            <>
              <PlusIcon />
              Add an email
            </>
          )}
        </Button>
      </div>
    </>
  );
}

type AccountRowProps = {
  account: Account;
};

function AccountRow({ account }: AccountRowProps) {
  const [isConnected, setIsConnected] = useState(account.isConnected);
  const action = connectActionOf(isConnected);

  return (
    <li className={ROW}>
      <BrandTile brand={account.brand} />
      <RowText
        title={account.name}
        line={accountLineOf(account, isConnected)}
      />
      <Button
        variant='outline'
        size='sm'
        className='rounded-md'
        aria-label={`${action} ${account.name}`}
        onClick={() => setIsConnected(!isConnected)}
      >
        {action}
      </Button>
    </li>
  );
}

function AccountSection() {
  return (
    <>
      <ul className={LIST}>
        {ACCOUNTS.map((account) => (
          <AccountRow key={account.name} account={account} />
        ))}
      </ul>
      <p className='text-muted-foreground px-4 py-3 text-xs text-pretty sm:px-5'>
        A connected account lets you sign in without typing your email.
      </p>
    </>
  );
}

export default function AuthKit31() {
  const [savedName, setSavedName] = useState(FIRST_NAME);

  return (
    <section aria-label='Your account' className={PANEL}>
      <header className='flex items-center gap-3 px-4 pt-4 pb-3 sm:px-5'>
        <Avatar seed={FIRST_NAME} className='size-11' />
        <div className='flex min-w-0 flex-col'>
          <h2 className='truncate text-sm font-medium'>{savedName}</h2>
          <p className='text-muted-foreground truncate text-xs'>
            Member since March
          </p>
        </div>
      </header>
      <Tabs defaultValue='profile'>
        <TabsList variant='underline' className='px-2 sm:px-3'>
          <TabsTab value='profile'>Profile</TabsTab>
          <TabsTab value='emails'>Emails</TabsTab>
          <TabsTab value='accounts'>Accounts</TabsTab>
        </TabsList>
        <TabsPanel value='profile' keepMounted>
          <ProfileSection savedName={savedName} onSaveName={setSavedName} />
        </TabsPanel>
        <TabsPanel value='emails' keepMounted>
          <EmailSection />
        </TabsPanel>
        <TabsPanel value='accounts' keepMounted>
          <AccountSection />
        </TabsPanel>
      </Tabs>
    </section>
  );
}
