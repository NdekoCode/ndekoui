'use client';

import { useState } from 'react';

import { ContactIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import {
  countryOf,
  internationalOf,
  isPhoneComplete,
  isPhoneEmpty,
  PhoneInput,
  type PhoneNumber,
} from '@/registry/ndeko/ui/phone-input';

type Contact = {
  name: string;
  phone: PhoneNumber;
};

const CARD =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col rounded-2xl p-1';

const FORM =
  'bg-card hairline-ring ring-border flex flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const MOST = 4;

const FIRST_CONTACTS: Contact[] = [
  { name: 'Mireille Tabor', phone: { iso: 'FR', digits: '555019842' } },
  { name: 'Jonas Eklind', phone: { iso: 'SE', digits: '555012377' } },
];

function isSamePhone(first: PhoneNumber, second: PhoneNumber) {
  return first.iso === second.iso && first.digits === second.digits;
}

function problemOf(contacts: Contact[], phone: PhoneNumber) {
  const known = contacts.find((contact) => isSamePhone(contact.phone, phone));
  if (known) {
    return `${known.name} already has this number.`;
  }
  const isShort = !isPhoneEmpty(phone) && !isPhoneComplete(phone);
  if (isShort) {
    return 'Keep going, a few digits are missing.';
  }
  return undefined;
}

function roomTextOf(count: number) {
  const left = MOST - count;
  if (left <= 0) {
    return 'The list is full. Remove a person to add another.';
  }
  if (left === 1) {
    return 'Room for 1 more person.';
  }
  return `Room for ${left} more people.`;
}

export default function PhoneInput02() {
  const [contacts, setContacts] = useState(FIRST_CONTACTS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState<PhoneNumber>({ iso: 'FR', digits: '' });
  const problem = problemOf(contacts, phone);
  const isFull = contacts.length >= MOST;
  const isEmpty = contacts.length === 0;
  const trimmedName = name.trim();
  const isReady = trimmedName !== '' && isPhoneComplete(phone);
  const hasProblem = problem !== undefined;
  const isBlocked = !isReady || isFull || hasProblem;

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (isBlocked) {
      return;
    }
    setContacts([...contacts, { name: trimmedName, phone }]);
    setName('');
    setPhone({ iso: phone.iso, digits: '' });
  };

  const remove = (removed: Contact) => {
    setContacts(contacts.filter((contact) => contact !== removed));
  };

  return (
    <section aria-label='Emergency contacts' className={CARD}>
      <form className={FORM} onSubmit={add}>
        <h3 className='text-sm font-medium'>Who to call in an emergency</h3>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input disabled={isFull} value={name} onValueChange={setName} />
        </Field>
        <PhoneInput
          label='Phone number'
          value={phone}
          error={problem}
          disabled={isFull}
          onValueChange={setPhone}
        />
        <Button type='submit' disabled={isBlocked}>
          Add this person
        </Button>
      </form>
      {isEmpty && (
        <EmptyState
          title='Nobody to call yet'
          description='Add at least one person before the hike.'
          icon={<ContactIcon />}
        />
      )}
      <ul className='flex flex-col px-3 pt-2'>
        {contacts.map((contact, index) => (
          <li
            key={internationalOf(contact.phone)}
            className='flex h-12 items-center gap-3 transition-opacity duration-200 starting:opacity-0'
          >
            <span className='text-muted-foreground w-3 text-xs tabular-nums'>
              {index + 1}
            </span>
            <Avatar seed={contact.name} className='size-7 shrink-0' />
            <div className='min-w-0 flex-1'>
              <p className='truncate text-[13px] font-medium'>{contact.name}</p>
              <p className='text-muted-foreground truncate text-xs tabular-nums'>
                {`${internationalOf(contact.phone)}, ${countryOf(contact.phone.iso).name}`}
              </p>
            </div>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label={`Remove ${contact.name}`}
              onClick={() => remove(contact)}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <p aria-live='polite' className='text-muted-foreground px-3 py-2 text-xs'>
        {roomTextOf(contacts.length)}
      </p>
    </section>
  );
}
