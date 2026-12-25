'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { ContactIcon, PlusIcon, Trash2Icon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { AddressText } from '@/registry/ndeko/ui/address-text';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Confirm } from './_parts/confirm';
import { CONTACTS, addressProblemOf, type Contact } from './_parts/contacts';
import { EmptyNote, Panel } from './_parts/panel';
import { NETWORKS, networkOf } from './_parts/wallet';

const SAMPLE_ADDRESS = 'vld1u0wqpr63tqjxf7ua9zfbg7cct3rk4b5cw4h6p2';

function networkFor(address: string) {
  return NETWORKS.find((network) => address.startsWith(network.prefix));
}

function nameProblemOf(name: string, book: readonly Contact[]) {
  const wanted = name.trim().toLowerCase();
  if (wanted === '') {
    return 'Give this contact a name';
  }
  const isTaken = book.some((contact) => contact.name.toLowerCase() === wanted);
  if (isTaken) {
    return 'This name is already in the book';
  }
  return null;
}

function entryProblemOf(address: string, book: readonly Contact[]) {
  const wanted = address.trim();
  if (wanted === '') {
    return 'Paste an address';
  }
  const network = networkFor(wanted);
  if (!network) {
    return 'No known network uses this kind of address';
  }
  const known = book.find((contact) => contact.address === wanted);
  if (known) {
    return `Already saved as ${known.name}`;
  }
  return addressProblemOf(wanted, network);
}

function contactOf(name: string, typed: string): Contact {
  const address = typed.trim();
  const network = networkFor(address) ?? NETWORKS[0];
  return { name: name.trim(), address, network: network.id };
}

function foundContacts(book: readonly Contact[], search: string) {
  const wanted = search.trim().toLowerCase();
  return book.filter((contact) => contact.name.toLowerCase().includes(wanted));
}

function shownError(problem: string | null, hasTried: boolean) {
  if (hasTried) {
    return problem;
  }
  return null;
}

type ContactFormProps = {
  book: readonly Contact[];
  onSave: (contact: Contact) => void;
  onCancel: () => void;
};

function ContactForm({ book, onSave, onCancel }: ContactFormProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [hasTried, setHasTried] = useState(false);
  const nameProblem = nameProblemOf(name, book);
  const addressProblem = entryProblemOf(address, book);
  const nameError = shownError(nameProblem, hasTried);
  const addressError = shownError(addressProblem, hasTried);

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasTried(true);
    const isRefused = nameProblem !== null || addressProblem !== null;
    if (isRefused) {
      return;
    }
    onSave(contactOf(name, address));
  }

  return (
    <form
      noValidate
      className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3'
      onSubmit={save}
    >
      <Field invalid={nameError !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>Name</FieldLabel>
        <Input autoComplete='off' value={name} onValueChange={setName} />
        <ErrorPresence error={nameError} />
      </Field>
      <Field invalid={addressError !== null} className='gap-0'>
        <div className='mb-1.5 flex items-center justify-between gap-2'>
          <FieldLabel>Address</FieldLabel>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='text-muted-foreground'
            onClick={() => setAddress(SAMPLE_ADDRESS)}
          >
            Use an example
          </Button>
        </div>
        <Input
          autoComplete='off'
          spellCheck={false}
          className='font-mono'
          value={address}
          onValueChange={setAddress}
        />
        <ErrorPresence error={addressError} />
      </Field>
      <div className='flex justify-end gap-2'>
        <Button type='button' variant='ghost' onClick={onCancel}>
          Cancel
        </Button>
        <Button type='submit'>Save contact</Button>
      </div>
    </form>
  );
}

type ContactRowProps = {
  contact: Contact;
  onRemove: () => void;
};

function ContactRow({ contact, onRemove }: ContactRowProps) {
  return (
    <li className='flex items-center gap-3 py-1.5 transition-opacity duration-200 starting:opacity-0'>
      <Avatar seed={contact.name} />
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{contact.name}</span>
        <AddressText
          value={contact.address}
          className='text-muted-foreground -ms-1'
        />
      </div>
      <TokenMark
        seed={contact.network}
        size='xs'
        title={networkOf(contact.network).name}
      />
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        aria-label={`Remove ${contact.name}`}
        className='text-muted-foreground'
        onClick={onRemove}
      >
        <Trash2Icon className='size-3.5' />
      </Button>
    </li>
  );
}

export default function Crypto18() {
  const [book, setBook] = useState(CONTACTS);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [leavingName, setLeavingName] = useState('');
  const found = foundContacts(book, search);
  const hasNone = found.length === 0;

  function save(contact: Contact) {
    setBook([contact, ...book]);
    setSearch('');
    setIsAdding(false);
    toast.success('Contact saved');
  }

  function askToRemove(name: string) {
    setLeavingName(name);
    setIsLeaving(true);
  }

  function remove() {
    setBook(book.filter((contact) => contact.name !== leavingName));
  }

  return (
    <Panel
      title='Address book'
      hint={countOf(book.length, 'contact')}
      action={
        !isAdding && (
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='rounded-md'
            onClick={() => setIsAdding(true)}
          >
            <PlusIcon className='size-3.5' />
            Add
          </Button>
        )
      }
    >
      {isAdding && (
        <ContactForm
          book={book}
          onSave={save}
          onCancel={() => setIsAdding(false)}
        />
      )}
      {!isAdding && (
        <Input
          type='search'
          aria-label='Search a contact'
          placeholder='Search a contact'
          value={search}
          onValueChange={setSearch}
        />
      )}
      {hasNone && (
        <EmptyNote
          icon={<ContactIcon />}
          title='Nobody here'
          hint='No contact has this name. Add one with its address.'
        />
      )}
      {!hasNone && (
        <ul className='flex flex-col'>
          {found.map((contact) => (
            <ContactRow
              key={contact.address}
              contact={contact}
              onRemove={() => askToRemove(contact.name)}
            />
          ))}
        </ul>
      )}
      <Confirm
        isOpen={isLeaving}
        title='Remove this contact?'
        text={`${leavingName} leaves the book. You will need the full address to add it again.`}
        action='Remove'
        onClose={() => setIsLeaving(false)}
        onConfirm={remove}
      />
    </Panel>
  );
}
